/* SeeYourHorse Website (B8b): eigene Hofseite unter seeyourhorse.ch/hof/<adresse>.
 * Daten nur über public.hof_seite(p_slug) (anon, security definer, feste Felder) und
 * public.hof_angebote(p_hof) für buchbare Angebote. Kein Framework, keine Cookies,
 * nichts im Browser gespeichert. Jeder Text aus der Datenbank geht durch esc(),
 * Links nur mit geprüftem Schema (https, tel, mailto).
 */
(function () {
  'use strict';
  var STAGING = /^staging\./i.test(location.hostname);
  var SB = STAGING ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';
  var KEY = STAGING ? 'sb_publishable_j9XqtX2jQHrwQ9L9zHoPMg_bcq0PKNk' : 'sb_publishable_RMFpoTqMxFXBMzRtiPbegA_6Afv53Y0'; // öffentlicher Publishable Key, wie in site.js

  var HOFTYP = { privatstall: 'Privatstall', pensionsstall: 'Pensionsstall', reitschule: 'Reitschule', reitverein: 'Reitverein',
    turnierstall: 'Turnierstall', gestuet: 'Gestüt', grossbetrieb: 'Großbetrieb' };
  var HALTUNG = { box: 'Box', paddock: 'Paddock', offenstall: 'Offenstall', weide: 'Weide' };
  var AUSSTATTUNG = { halle: 'Halle', platz: 'Platz', ovalbahn: 'Ovalbahn', passbahn: 'Passbahn' };
  var ART = { pension: 'Pension', gastbox: 'Gastbox', kurs: 'Kurs', reitstunde: 'Reitstunde', sonstiges: 'Sonstiges', platz: 'Platz oder Halle' };

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function https(u) { return /^https:\/\/[^\s"'<>]+$/.test(String(u || '')) ? String(u) : ''; }
  function webLink(u) { return /^https?:\/\/[^\s"'<>]+$/.test(String(u || '')) ? String(u) : ''; }
  function gross(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function eur(n) {
    var z = Number(n);
    return isFinite(z) ? z.toLocaleString('de-CH', { minimumFractionDigits: z % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €' : '';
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

  // Adresse aus /hof/<adresse>; ?hof=<adresse> für die lokale Vorschau ohne Umleitung.
  function adresse() {
    var m = location.pathname.match(/\/hof\/([a-z0-9._-]{2,80})\/?$/i);
    if (m) return decodeURIComponent(m[1]);
    var q = new URLSearchParams(location.search).get('hof');
    return q && /^[a-z0-9._-]{2,80}$/i.test(q) ? q : '';
  }

  function leer() {
    zeigen('[data-hs-laden]', false);
    zeigen('[data-hs-leer]', true);
    document.title = 'Hofseite nicht gefunden · SeeYourHorse';
  }

  function malen(d) {
    var buchLink = 'https://seeyourhorse.ch/app/#/hof/' + encodeURIComponent(d.slug || '') + '/buchen';
    var titel = d.name || 'Hof';
    document.title = titel + ' · SeeYourHorse';
    var robots = document.querySelector('meta[name="robots"]'); if (robots) robots.remove();
    meta('description', d.kurz || String(d.ueber_uns || '').slice(0, 160));
    meta('og:title', titel);
    meta('og:description', d.kurz || '');
    meta('og:type', 'website');
    if (https(d.cover_url)) meta('og:image', https(d.cover_url));

    var tb = $('[data-hs-titelbild]');
    // Bild-URL nur https, Zeichen, die aus url("…") ausbrechen könnten, kodiert.
    if (tb && https(d.cover_url)) tb.style.backgroundImage = 'url("' + https(d.cover_url).replace(/["\\\n\r()]/g, encodeURIComponent) + '")';
    var logo = $('[data-hs-logo]');
    if (logo) logo.innerHTML = https(d.logo_url) ? '<img src="' + esc(https(d.logo_url)) + '" alt="">' : esc(titel.charAt(0).toUpperCase());
    $('[data-hs-name]').textContent = titel;
    var ortZeile = d.adresse || [d.plz, d.ort].filter(Boolean).join(' ');
    $('[data-hs-ort]').textContent = [HOFTYP[d.hoftyp] || '', ortZeile].filter(Boolean).join(' · ');

    var tags = [];
    if (d.kurz) tags.push('<span class="hs-tag">' + esc(d.kurz) + '</span>');
    if (d.plaetze_frei === true) tags.push('<span class="hs-tag frei">' + (d.freie_boxen > 0 ? esc(d.freie_boxen) + (d.freie_boxen === 1 ? ' Box frei' : ' Boxen frei') : 'Plätze frei') + '</span>');
    if (d.plaetze_frei === false) tags.push('<span class="hs-tag">Derzeit belegt</span>');
    (d.haltung || []).forEach(function (k) { tags.push('<span class="hs-tag">' + esc(HALTUNG[k] || k) + '</span>'); });
    (d.ausstattung || []).forEach(function (k) { tags.push('<span class="hs-tag">' + esc(AUSSTATTUNG[k] || k) + '</span>'); });
    (d.rassen || []).forEach(function (k) { tags.push('<span class="hs-tag">' + esc(gross(k)) + '</span>'); });
    $('[data-hs-tags]').innerHTML = tags.join('');

    var akt = [];
    if (d.buchbar) akt.push('<a class="btn btn-primary" href="' + esc(buchLink) + '">Jetzt buchen</a>');
    if (d.email) akt.push('<a class="btn ' + (d.buchbar ? 'btn-ghost' : 'btn-primary') + '" href="mailto:' + esc(d.email) + '">E-Mail schreiben</a>');
    if (d.tel) akt.push('<a class="btn btn-ghost" href="tel:' + esc(String(d.tel).replace(/[^+\d]/g, '')) + '">Anrufen</a>');
    $('[data-hs-aktionen]').innerHTML = akt.join('');

    if (d.ueber_uns) { $('[data-hs-ueber-text]').textContent = d.ueber_uns; zeigen('[data-hs-ueber]', true); }
    if ((d.angebote || []).length) {
      $('[data-hs-leistungen-liste]').innerHTML = d.angebote.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('');
      zeigen('[data-hs-leistungen]', true);
    }
    $('[data-hs-abschnitte]').innerHTML = (d.sections || []).filter(function (s) { return s && (s.titel || s.inhalt); }).map(function (s) {
      return '<section class="hs-block">' + (s.titel ? '<h2>' + esc(s.titel) + '</h2>' : '') + '<p class="hs-text">' + esc(s.inhalt || '') + '</p></section>';
    }).join('');
    var bilder = (d.galerie || []).map(https).filter(Boolean);
    if (bilder.length) {
      $('[data-hs-galerie-liste]').innerHTML = bilder.map(function (u) { return '<img src="' + esc(u) + '" alt="" loading="lazy">'; }).join('');
      zeigen('[data-hs-galerie]', true);
    }
    var k = [];
    if (ortZeile) k.push('<p>' + esc(ortZeile) + (d.lage_genau === false ? ' (ungefähre Lage)' : '') + '</p>');
    if (d.tel) k.push('<p><a href="tel:' + esc(String(d.tel).replace(/[^+\d]/g, '')) + '">' + esc(d.tel) + '</a></p>');
    if (d.email) k.push('<p><a href="mailto:' + esc(d.email) + '">' + esc(d.email) + '</a></p>');
    if (webLink(d.web)) k.push('<p><a href="' + esc(webLink(d.web)) + '" target="_blank" rel="noopener">' + esc(d.web) + '</a></p>');
    if (k.length) { $('[data-hs-kontakt-liste]').innerHTML = k.join(''); zeigen('[data-hs-kontakt]', true); }

    zeigen('[data-hs-laden]', false);
    zeigen('[data-hs-seite]', true);

    if (d.buchbar && d.id) {
      rpc('hof_angebote', { p_hof: d.id }).then(function (liste) {
        liste = Array.isArray(liste) ? liste : [];
        if (!liste.length) return;
        $('[data-hs-angebote-liste]').innerHTML = liste.map(function (a) {
          var zeile = [ART[a.art] || '', a.preis != null ? 'ab ' + eur(a.preis) + (a.einheit ? ' / ' + a.einheit : '') : ''].filter(Boolean).join(' · ');
          var link = buchLink + (/^[0-9a-f-]{36}$/.test(String(a.id || '')) ? '/' + a.id : '');
          return '<div class="hs-angebot"><strong>' + esc(a.name || 'Angebot') + '</strong>' + (zeile ? '<span>' + esc(zeile) + '</span>' : '')
            + (a.beschreibung ? '<p class="hs-text">' + esc(a.beschreibung) + '</p>' : '')
            + '<a href="' + esc(link) + '">Buchen</a></div>';
        }).join('');
        zeigen('[data-hs-angebote]', true);
      }).catch(function () { /* Angebote sind ein Zusatz, die Seite steht auch ohne */ });
    }
  }

  function start() {
    var a = adresse();
    if (!a) { leer(); return; }
    rpc('hof_seite', { p_slug: a }).then(function (d) {
      if (d && d.name) malen(d); else leer();
    }).catch(leer);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
