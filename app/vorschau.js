// =============================================================================
// SeeYourHorse — Vorschau im Geräterahmen (vorschau.html)
//   /app/vorschau.html   Team: Änderungen ansehen, Gerät, Design und Darstellung wählen
//   /test/rahmen.html    W14: Testversion, nur Gerät (Design-Auswahl mit ?team=1)
//
// Alle Einstellungen stehen in der Adresse dieser Seite, nichts im Gerätespeicher:
//   ?geraet=iphone|ipad|mac  &lage=hoch|quer (nur iPad)  &design=<name>  &thema=hell|dunkel
// Die App im iframe liest design und thema über Paddock.Vorschau (Script.js) aus dieser
// Adresse. Gerätewechsel ändert nur die Größe des iframes, die App bleibt, wo sie ist.
//
// Neue Design-Variante: Block in design-varianten.css anlegen und unten in DESIGNS eintragen.
// =============================================================================
(function () {
  'use strict';

  var GERAETE = [['iphone', 'iPhone'], ['ipad', 'iPad'], ['mac', 'MacBook']];
  var MASSE = { iphone: [393, 852], ipad: [820, 1180], ipadquer: [1180, 820], mac: [1440, 900] };
  var LAGEN = [['hoch', 'Hoch'], ['quer', 'Quer']];
  var DESIGNS = [['bestand', 'Bestand'], ['workbook', 'Workbook']];
  var THEMEN = [['', 'Wie Gerät'], ['hell', 'Hell'], ['dunkel', 'Dunkel']];
  var SOCKEL_UEBERSTAND = 140;   // .geraet.mac .sockel ist 140 px breiter als der Bildschirm

  var test = /\/test\//.test(location.pathname);
  var app = document.getElementById('app');
  var geraet = document.getElementById('geraet');
  var buehne = document.getElementById('buehne');

  function gueltig(liste, wert, standard) {
    return liste.some(function (e) { return e[0] === wert; }) ? wert : standard;
  }
  function lesen() {
    var p = new URLSearchParams(location.search);
    return {
      geraet: gueltig(GERAETE, p.get('geraet'), 'iphone'),
      lage: gueltig(LAGEN, p.get('lage'), 'hoch'),
      design: gueltig(DESIGNS, p.get('design'), 'bestand'),
      thema: gueltig(THEMEN, p.get('thema') || '', ''),
      team: !test || p.get('team') === '1'
    };
  }
  // Nur die eigenen Werte ändern, andere (z. B. demo und rolle der Testversion) bleiben.
  function schreiben(name, wert, standard) {
    var u = new URL(location.href);
    if (!wert || wert === standard) u.searchParams.delete(name); else u.searchParams.set(name, wert);
    if (name === 'geraet' && wert !== 'ipad') u.searchParams.delete('lage');
    history.replaceState(history.state, '', u.href);
  }

  // Symbole für die Knöpfe (feste Pfade, keine Daten)
  var SYMBOLE = {
    iphone: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M11 18h2'],
    ipad: ['M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M11 19h2'],
    mac: ['M5 5h14a1 1 0 0 1 1 1v10H4V6a1 1 0 0 1 1-1z', 'M2 19h20'],
    hoch: ['M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'],
    quer: ['M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z']
  };
  var NS = 'http://www.w3.org/2000/svg';
  function symbol(name) {
    if (!SYMBOLE[name]) return null;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    SYMBOLE[name].forEach(function (d) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.appendChild(p); });
    return svg;
  }

  function segment(id, liste, aktiv, beiWahl) {
    var host = document.getElementById(id);
    while (host.firstChild) host.removeChild(host.firstChild);
    liste.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      var ic = symbol(e[0]);
      if (ic) b.appendChild(ic);
      var t = document.createElement('span');
      t.className = 'text';
      t.textContent = e[1];
      b.appendChild(t);
      if (ic) b.title = e[1];
      b.setAttribute('aria-pressed', String(e[0] === aktiv));
      b.addEventListener('click', function () { if (e[0] !== aktiv) beiWahl(e[0]); });
      host.appendChild(b);
    });
  }

  function passen() {
    var z = lesen();
    var w = geraet.offsetWidth + (z.geraet === 'mac' ? SOCKEL_UEBERSTAND : 0);
    var h = geraet.offsetHeight;
    var s = Math.min(1, (buehne.clientWidth - 32) / w, (buehne.clientHeight - 32) / h);
    geraet.style.transform = 'scale(' + s + ')';
  }

  // App im iframe neu einfärben, ohne neu zu laden. Ältere App-Stände ohne Paddock.Vorschau: neu laden.
  function appAnwenden() {
    try {
      var v = app.contentWindow.Paddock && app.contentWindow.Paddock.Vorschau;
      if (v && typeof v.anwenden === 'function') { v.anwenden(); return; }
    } catch (e) {}
    neuLaden();
  }
  function neuLaden() {
    var k = document.getElementById('neu-laden');
    k.classList.remove('dreht'); void k.offsetWidth; k.classList.add('dreht');
    try { app.contentWindow.location.reload(); } catch (e) { app.src = app.src; }
  }

  function zeichnen() {
    var z = lesen();
    var masse = MASSE[z.geraet === 'ipad' && z.lage === 'quer' ? 'ipadquer' : z.geraet];
    geraet.className = 'geraet ' + z.geraet;
    app.width = masse[0]; app.height = masse[1];
    app.style.width = masse[0] + 'px'; app.style.height = masse[1] + 'px';

    segment('w-geraet', GERAETE, z.geraet, function (w) { schreiben('geraet', w, 'iphone'); zeichnen(); });
    document.getElementById('g-lage').hidden = z.geraet !== 'ipad';
    segment('w-lage', LAGEN, z.lage, function (w) { schreiben('lage', w, 'hoch'); zeichnen(); });
    document.getElementById('g-design').hidden = !z.team;
    document.getElementById('g-thema').hidden = !z.team;
    segment('w-design', DESIGNS, z.design, function (w) { schreiben('design', w, 'bestand'); zeichnen(); appAnwenden(); });
    segment('w-thema', THEMEN, z.thema, function (w) { schreiben('thema', w, ''); zeichnen(); appAnwenden(); });

    // „Ganzes Fenster“: App ohne Rahmen, laufende Demo der Testversion mitnehmen.
    var voll = new URL('./', location.href), jetzt = new URLSearchParams(location.search);
    if (test) voll.searchParams.set('ansicht', 'mac');
    ['demo', 'rolle'].forEach(function (k) { if (jetzt.get(k)) voll.searchParams.set(k, jetzt.get(k)); });
    document.getElementById('vollbild').href = voll.href;

    var name = GERAETE.filter(function (e) { return e[0] === z.geraet; })[0][1];
    document.title = 'SeeYourHorse ' + (test ? 'Test' : 'Vorschau') + ' · ' + name;
    passen();
  }

  // Stand der ausgelieferten Version (Git-Stand aus dem Service Worker, scripts/pwa-bauen.sh).
  function standZeigen() {
    if (!window.fetch) return;
    fetch('sw.js', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var m = /const VERSION = '([^']+)'/.exec(t || '');
      if (m && m[1].indexOf('__') !== 0) document.getElementById('stand').textContent = ' · Stand ' + m[1];
    }).catch(function () {});
  }

  document.getElementById('marke').textContent = test ? 'Demo' : 'Vorschau';
  document.getElementById('neu-laden').addEventListener('click', neuLaden);
  // Tastatur: 1 bis 3 Gerät, R neu laden, F ganzes Fenster (nicht, während man in der App tippt:
  // dann liegt der Fokus im iframe und die Tasten kommen hier nicht an).
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target && e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
    var n = { '1': 'iphone', '2': 'ipad', '3': 'mac' }[e.key];
    if (n) { schreiben('geraet', n, 'iphone'); zeichnen(); e.preventDefault(); return; }
    if (e.key === 'r' || e.key === 'R') { neuLaden(); e.preventDefault(); return; }
    if (e.key === 'f' || e.key === 'F') { location.href = document.getElementById('vollbild').href; }
  });
  window.addEventListener('resize', passen);
  zeichnen();
  if (lesen().team) standZeigen();   // Stand nur fürs Team, Tester brauchen ihn nicht
})();
