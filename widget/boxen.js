/* SeeYourHorse · Freie-Boxen-Widget (W5)
 * Einbinden auf der Website eines Hofs:
 *   <div data-syh-boxen="<kennung-aus-der-app>"></div>
 *   <script src="https://seeyourhorse.ch/widget/boxen.js" async></script>
 * Daten kommen aus public.hof_boxen_widget(slug). Der Hof schaltet das Widget in der
 * App ein (Einstellungen, Sichtbarkeit). Ohne Freigabe zeigt das Widget nichts an.
 * Eigenes Shadow DOM: keine Konflikte mit dem CSS der Hof-Website.
 */
(function () {
  'use strict';
  // #193 Staging: entscheidend ist, von wo das Skript geladen wird (nicht die Hof-Website).
  // Von staging.… geladen → Staging-Projekt, ohne eingetragene Werte keine Datenbank.
  // Ist document.currentScript leer (z. B. als Modul oder aus einem Callback ausgeführt),
  // gilt die Quelle als unbekannt und das Widget nutzt Produktion. Zum Testen auf Staging
  // das Skript deshalb als normales <script src="https://staging.…"> einbinden.
  var QUELLE = (document.currentScript && document.currentScript.src) || '';
  var STAGING = /^https?:\/\/staging\./i.test(QUELLE);
  var URL_ = STAGING ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';
  var KEY = STAGING ? 'sb_publishable_j9XqtX2jQHrwQ9L9zHoPMg_bcq0PKNk' : 'sb_publishable_RMFpoTqMxFXBMzRtiPbegA_6Afv53Y0'; // öffentlicher Publishable Key
  var SITE = 'https://seeyourhorse.ch';

  var CSS = ':host{all:initial;display:block;font-family:Inter,system-ui,-apple-system,sans-serif;}' +
    '.k{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.4;box-sizing:border-box;max-width:360px;background:#F3F0E7;color:#232219;border:1px solid #D2CBB4;border-radius:18px;padding:18px 20px;}' +
    '.o{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#374528;font-weight:600;margin:0 0 6px;}' +
    '.n{font-size:18px;font-weight:700;margin:0 0 2px;line-height:1.25;}' +
    '.ort{font-size:13px;color:#6C6857;margin:0 0 14px;}' +
    '.z{display:flex;align-items:baseline;gap:8px;margin:0 0 14px;}' +
    '.z b{font-size:34px;line-height:1;color:#465631;font-variant-numeric:tabular-nums;}' +
    '.z span{font-size:14px;color:#232219;}' +
    '.voll b{color:#8F5F1E;}' +
    'a{display:inline-flex;align-items:center;gap:6px;background:#465631;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 16px;border-radius:999px;}' +
    'a:hover{background:#374528;}a:focus-visible{outline:2px solid #465631;outline-offset:3px;}' +
    '.f{font-size:11px;color:#9A9482;margin:12px 0 0;}.f a{all:unset;color:#6C6857;text-decoration:underline;cursor:pointer;}' +
    '@media (prefers-color-scheme:dark){.k{background:#23271E;color:#ECE8DA;border-color:#34392C;}.o{color:#B9C99A;}.ort,.f,.f a{color:#B4AE99;}.z span{color:#ECE8DA;}.z b{color:#B9C99A;}.voll b{color:#E2B26A;}a{background:#55693B;}}';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function zeichne(host, d) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    if (!d) { root.innerHTML = ''; return; }
    var n = Number(d.freie_boxen) || 0;
    var frei = n > 0 || d.plaetze_frei === true;
    var zahl = n > 0 ? n : (frei ? '✓' : '0');
    var text = n === 1 ? 'Box frei' : n > 1 ? 'Boxen frei' : (frei ? 'Plätze frei' : 'Derzeit alles belegt');
    var link = SITE + '/?hof=' + encodeURIComponent(d.slug || '') + '#warteliste';
    root.innerHTML = '<style>' + CSS + '</style>' +
      '<div class="k" role="region" aria-label="Freie Boxen bei ' + esc(d.name) + '">' +
      '<p class="o">Freie Boxen</p>' +
      '<p class="n">' + esc(d.name) + '</p>' +
      (d.ort ? '<p class="ort">' + esc(d.ort) + '</p>' : '') +
      '<p class="z' + (frei ? '' : ' voll') + '"><b>' + esc(zahl) + '</b><span>' + esc(text) + '</span></p>' +
      (frei ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">Platz anfragen</a>' : '') +
      '<p class="f">Stand live aus <a href="' + SITE + '" target="_blank" rel="noopener">SeeYourHorse</a></p>' +
      '</div>';
  }

  function laden(host) {
    var slug = (host.getAttribute('data-syh-boxen') || '').trim();
    if (!slug || host.getAttribute('data-syh-geladen')) return;
    host.setAttribute('data-syh-geladen', '1');
    fetch(URL_ + '/rest/v1/rpc/hof_boxen_widget', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_slug: slug })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { zeichne(host, d); })
      .catch(function () { zeichne(host, null); });
  }

  function alle() {
    var els = document.querySelectorAll('[data-syh-boxen]');
    for (var i = 0; i < els.length; i++) laden(els[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alle);
  else alle();
})();
