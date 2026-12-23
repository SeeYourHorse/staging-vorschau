/* SeeYourHorse Website (Pflegezettel, #436): Seite für eine Vertretung unter seeyourhorse.ch/pflege/<schluessel>.
 * Daten nur über public.pflegezettel_lesen(p_token) (anon, security definer). Der Schlüssel steht nur in der Adresse,
 * wird nicht gespeichert und nicht weitergegeben (no-referrer). Jeder Text aus der Datenbank geht durch textContent
 * oder esc(), Telefonlinks nur mit Ziffern.
 */
(function () {
  'use strict';
  var STAGING = /^staging\./i.test(location.hostname);
  var SB = STAGING ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';
  var KEY = STAGING ? 'sb_publishable_j9XqtX2jQHrwQ9L9zHoPMg_bcq0PKNk' : 'sb_publishable_RMFpoTqMxFXBMzRtiPbegA_6Afv53Y0'; // öffentlicher Publishable Key, wie in site.js

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function zeigen(sel, an) { var el = $(sel); if (el) el.hidden = !an; }
  function tel(t) { return String(t || '').replace(/[^+\d]/g, '').slice(0, 20); }
  function anruf(name, nummer) {
    var n = tel(nummer);
    if (!name && !nummer) return '';
    return '<li>' + esc(name || '') + (n ? ' <a href="tel:' + esc(n) + '">' + esc(nummer) + '</a>' : (nummer ? ' ' + esc(nummer) : '')) + '</li>';
  }
  function rpc(fn, args) {
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}), referrerPolicy: 'no-referrer'
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function schluessel() {
    var m = location.pathname.match(/\/pflege\/([0-9a-f]{64})\/?$/i);
    if (m) return m[1].toLowerCase();
    var q = new URLSearchParams(location.search).get('z');
    return q && /^[0-9a-f]{64}$/i.test(q) ? q.toLowerCase() : '';
  }
  function leer() { zeigen('[data-pz-laden]', false); zeigen('[data-pz-leer]', true); document.title = 'Pflegezettel nicht gültig · SeeYourHorse'; }

  var ZEIT = { morgens: 'Morgens', mittags: 'Mittags', abends: 'Abends' };
  function abschnitt(titel, inhalt) { return inhalt ? '<h3>' + esc(titel) + '</h3>' + inhalt : ''; }
  function absatz(t) { return t ? '<p>' + esc(t) + '</p>' : ''; }

  function pferd(p) {
    var f = (p.futter || []).map(function (z) {
      return '<li>' + esc((ZEIT[z.zeit] || z.zeit || '') + ': ' + z.futter + (z.menge ? ', ' + z.menge : '') + (z.hinweis ? ' (' + z.hinweis + ')' : '')) + '</li>';
    }).join('');
    var n = p.notfall || {};
    var kon = [];
    if (n.tierarzt || n.tierarzt_telefon) kon.push(anruf('Tierarzt ' + (n.tierarzt || ''), n.tierarzt_telefon));
    if (n.notdienst_telefon) kon.push(anruf('Notdienst', n.notdienst_telefon));
    if (n.hufschmied || n.hufschmied_telefon) kon.push(anruf('Hufschmied ' + (n.hufschmied || ''), n.hufschmied_telefon));
    return '<section class="pz-pferd"><h2>' + esc(p.name) + '</h2>'
      + abschnitt('Futter', f ? '<ul>' + f + '</ul>' : '')
      + abschnitt('Decke', absatz(p.decke || (p.schur ? 'Schur: ' + p.schur : '')))
      + abschnitt('Weide', absatz(p.weide))
      + abschnitt('Medikamente', absatz(n.medikamente))
      + abschnitt('Allergien', absatz(n.allergien))
      + abschnitt('Besonderheiten', absatz(n.besonderheiten))
      + abschnitt('Tierarzt und Hufschmied', kon.length ? '<ul class="pz-kontakte">' + kon.join('') + '</ul>' : '')
      + '</section>';
  }

  function malen(d) {
    var z = d.inhalt || {};
    document.title = (d.titel || 'Pflegezettel') + ' · SeeYourHorse';
    $('[data-pz-titel]').textContent = d.titel || 'Pflegezettel';
    var bis = new Date(d.endet_am);
    $('[data-pz-gueltig]').textContent = isNaN(bis) ? '' : 'Gültig bis ' + bis.toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ', ' + bis.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }) + ' Uhr';
    if (z.hinweis) { var h = $('[data-pz-hinweis]'); h.textContent = z.hinweis; h.hidden = false; }
    $('[data-pz-pferde]').innerHTML = (z.pferde || []).map(pferd).join('');
    var nk = z.notfallkontakt;
    if (nk && (nk.name || nk.telefon)) { $('[data-pz-kontakt-liste]').innerHTML = anruf(nk.name || 'Notfallkontakt', nk.telefon); zeigen('[data-pz-kontakt]', true); }
    zeigen('[data-pz-laden]', false);
    zeigen('[data-pz-seite]', true);
  }

  var s = schluessel();
  if (!s) { leer(); return; }
  rpc('pflegezettel_lesen', { p_token: s }).then(function (d) { if (d && d.inhalt) malen(d); else leer(); }).catch(leer);
})();
