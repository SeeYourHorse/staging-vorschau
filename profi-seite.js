/* SeeYourHorse Website (DL-Seite): eigene Seite eines Dienstleisters unter seeyourhorse.ch/profi/<adresse>.
 * Daten nur über public.dienstleister_seite(p_slug) (anon, security definer, feste Felder). Kein Framework,
 * keine Cookies, nichts im Browser gespeichert. Jeder Text aus der Datenbank geht durch esc() oder textContent,
 * Links nur mit geprüftem Schema (https, http, tel, mailto).
 */
(function () {
  'use strict';
  var STAGING = /^staging\./i.test(location.hostname);
  var SB = STAGING ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';
  var KEY = STAGING ? 'sb_publishable_j9XqtX2jQHrwQ9L9zHoPMg_bcq0PKNk' : 'sb_publishable_RMFpoTqMxFXBMzRtiPbegA_6Afv53Y0'; // öffentlicher Publishable Key, wie in site.js

  var ART = { hufschmied: 'Hufschmied', tierarzt: 'Tierarzt', trainer: 'Trainer', sattler: 'Sattler', physio: 'Physiotherapie',
    futter: 'Futter', transport: 'Transport', sonstiges: 'Dienstleistung', sonstig: 'Dienstleistung' };

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Website: mit oder ohne Schema eingetragen; nur http(s) wird zum Link.
  function webLink(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    return /^https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+([\/?#][^\s"'<>]*)?$/i.test(u) ? u : '';
  }
  function rpc(fn, args) {
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {})
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function meta(name, wert) {
    var attr = /^og:/.test(name) ? 'property' : 'name';
    var el = document.querySelector('meta[' + attr + '="' + name + '"]');
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr, name); document.head.appendChild(el); }
    el.setAttribute('content', wert);
  }
  function zeigen(sel, an) { var el = $(sel); if (el) el.hidden = !an; }

  // Adresse aus /profi/<adresse>; ?profi=<adresse> für die lokale Vorschau ohne Umleitung.
  function adresse() {
    var m = location.pathname.match(/\/profi\/([a-z0-9._-]{2,80})\/?$/i);
    if (m) return decodeURIComponent(m[1]);
    var q = new URLSearchParams(location.search).get('profi');
    return q && /^[a-z0-9._-]{2,80}$/i.test(q) ? q : '';
  }

  function leer() {
    zeigen('[data-hs-laden]', false);
    zeigen('[data-hs-leer]', true);
    document.title = 'Seite nicht gefunden · SeeYourHorse';
  }

  function malen(d) {
    var titel = d.name || 'Dienstleister';
    var art = ART[d.kategorie] || '';
    document.title = titel + ' · SeeYourHorse';
    var robots = document.querySelector('meta[name="robots"]'); if (robots) robots.remove();
    meta('description', d.kurz || String(d.ueber_uns || d.leistungen || '').slice(0, 160));
    meta('og:title', titel);
    meta('og:description', d.kurz || '');
    meta('og:type', 'website');

    var logo = $('[data-hs-logo]');
    if (logo) logo.textContent = titel.charAt(0).toUpperCase();
    $('[data-hs-name]').textContent = titel;
    $('[data-hs-ort]').textContent = [art, d.region].filter(Boolean).join(' · ');
    $('[data-hs-tags]').innerHTML = d.kurz ? '<span class="hs-tag">' + esc(d.kurz) + '</span>' : '';

    var akt = [];
    if (d.email) akt.push('<a class="btn btn-primary" href="mailto:' + esc(d.email) + '">E-Mail schreiben</a>');
    if (d.tel) akt.push('<a class="btn ' + (d.email ? 'btn-ghost' : 'btn-primary') + '" href="tel:' + esc(String(d.tel).replace(/[^+\d]/g, '')) + '">Anrufen</a>');
    $('[data-hs-aktionen]').innerHTML = akt.join('');

    if (d.ueber_uns) { $('[data-hs-ueber-text]').textContent = d.ueber_uns; zeigen('[data-hs-ueber]', true); }
    if (d.leistungen) { $('[data-hs-leistungen-text]').textContent = d.leistungen; zeigen('[data-hs-leistungen]', true); }

    var k = [];
    if (d.region) k.push('<p>' + esc(d.region) + '</p>');
    if (d.tel) k.push('<p><a href="tel:' + esc(String(d.tel).replace(/[^+\d]/g, '')) + '">' + esc(d.tel) + '</a></p>');
    if (d.email) k.push('<p><a href="mailto:' + esc(d.email) + '">' + esc(d.email) + '</a></p>');
    if (webLink(d.web)) k.push('<p><a href="' + esc(webLink(d.web)) + '" target="_blank" rel="noopener">' + esc(String(d.web).replace(/^https?:\/\//i, '')) + '</a></p>');
    if (k.length) { $('[data-hs-kontakt-liste]').innerHTML = k.join(''); zeigen('[data-hs-kontakt]', true); }

    zeigen('[data-hs-laden]', false);
    zeigen('[data-hs-seite]', true);
  }

  function start() {
    var a = adresse();
    if (!a) { leer(); return; }
    rpc('dienstleister_seite', { p_slug: a }).then(function (d) {
      if (d && d.name) malen(d); else leer();
    }).catch(leer);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
