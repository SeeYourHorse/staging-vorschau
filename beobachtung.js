/* SeeYourHorse Website (Beobachtungen, #434): Seite für Tierarzt oder Therapeut unter seeyourhorse.ch/beobachtung/<schluessel>.
 * Daten nur über die Edge Function beobachtung-teilen (Schlüssel im Body, Fotos und Videos als kurzlebige Links).
 * Der Schlüssel steht nur in der Adresse, wird nicht gespeichert und nicht weitergegeben (no-referrer).
 * Texte gehen durch textContent, Medien-Adressen nur mit https.
 */
(function () {
  'use strict';
  var STAGING = /^staging\./i.test(location.hostname);
  var SB = STAGING ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';

  function $(s) { return document.querySelector(s); }
  function zeigen(sel, an) { var el = $(sel); if (el) el.hidden = !an; }
  function el(tag, klasse, text) { var e = document.createElement(tag); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; }
  function datum(iso) {
    var d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    return isNaN(d) ? '' : d.toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  function schluessel() {
    var m = location.pathname.match(/\/beobachtung\/([0-9a-f]{64})\/?$/i);
    if (m) return m[1].toLowerCase();
    var q = new URLSearchParams(location.search).get('z');
    return q && /^[0-9a-f]{64}$/i.test(q) ? q.toLowerCase() : '';
  }
  function leer() { zeigen('[data-pz-laden]', false); zeigen('[data-pz-leer]', true); document.title = 'Link nicht gültig · SeeYourHorse'; }
  function medium(m) {
    if (!m || !/^https:\/\//.test(m.url || '')) return null;
    if (m.art === 'video') { var v = el('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = m.url; return v; }
    var a = el('a'); a.href = m.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    var i = el('img'); i.src = m.url; i.alt = 'Foto'; i.loading = 'lazy'; a.appendChild(i); return a;
  }
  function malen(d) {
    document.title = (d.titel || 'Beobachtungen') + ' · SeeYourHorse';
    $('[data-pz-titel]').textContent = (d.titel || 'Beobachtungen') + (d.pferd ? ' · ' + d.pferd : '');
    var bis = new Date(d.endet_am);
    $('[data-pz-gueltig]').textContent = isNaN(bis) ? '' : 'Gültig bis ' + bis.toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ', ' + bis.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }) + ' Uhr';
    var host = $('[data-pz-pferde]');
    (d.eintraege || []).forEach(function (e) {
      var s = el('section', 'pz-pferd');
      s.appendChild(el('p', 'pz-datum', datum(e.datum)));
      s.appendChild(el('h2', '', e.titel));
      if (e.text) s.appendChild(el('p', '', e.text));
      var ms = (e.medien || []).map(medium).filter(Boolean);
      if (ms.length) { var g = el('div', 'pz-medien'); ms.forEach(function (x) { g.appendChild(x); }); s.appendChild(g); }
      host.appendChild(s);
    });
    zeigen('[data-pz-laden]', false);
    zeigen('[data-pz-seite]', true);
  }
  var s = schluessel();
  if (!s) { leer(); return; }
  fetch(SB + '/functions/v1/beobachtung-teilen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: s }), referrerPolicy: 'no-referrer' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { if (d && d.eintraege) malen(d); else leer(); })
    .catch(leer);
})();
