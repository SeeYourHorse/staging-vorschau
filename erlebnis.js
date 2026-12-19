/* SeeYourHorse Website (W6): das Erlebnis auf der Startseite.
 * Name des Pferdes, Wischkarten mit Auswertung, „Ein Tag mit …“, Umzug zum Ziehen,
 * Fortschritt als Reitbahn, Hufabdruck auf Knöpfen, Ton (aus, bis man ihn einschaltet),
 * Easter Egg. Seit W13 nur auf „Ausprobieren“; Clips, Einladen, Hofcheck und Polaroids stehen in site.js. Kein Framework.
 * sessionStorage nur für Komfort (Name, Ton), immer in try/catch. Nichts geht an einen Server.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STANDARD = '';   // ohne Eingabe steht „Dein Pferd“ (je Stelle gebeugt über data-leer)
  var LANG = root.lang === 'fr' ? 'fr' : root.lang === 'en' ? 'en' : 'de';
  var FR = LANG === 'fr', EN = LANG === 'en';
  // Englisch über eine Tabelle (Schlüssel = deutscher Text), damit t(de, fr) überall gleich bleibt.
  var EN_TEXT = {
    'de-DE': 'en-GB',
    ' von ': ' of ',
    ' Uhr': '',
    'Noch wach? Schön, dass du da bist.': 'Still up? Glad you’re here.',
    'Guten Morgen.': 'Good morning.',
    'Schön, dass du da bist.': 'Glad you’re here.',
    'Guten Abend.': 'Good evening.',
    'Noch spät im Stall?': 'Late night at the barn?',
    'Ton ausschalten': 'Mute sound',
    'Ton einschalten': 'Turn on sound',
    'Kenn ich': 'Been there',
    'Nicht bei mir': 'Not me',
    'Dein Kalender ist schon voll.': 'Your calendar is already full.',
    'Dein Stall läuft schon rund.': 'Your barn already runs smoothly.',
    'Du hast alles im Griff.': 'You’ve got it all under control.',
    'Dann zeigen wir dir gern, was SeeYourHorse sonst noch kann.': 'Then let us show you what else SeeYourHorse can do.',
    'Das bringt dir dein Eintrag:': 'What your listing gets you:',
    'Das würde deinem Stall am meisten helfen:': 'What would help your barn most:',
    'Dir und deinem Pferd hilft am meisten:': 'What will help you and your horse most:',
    'Du kennst den Alltag genau. Genau dafür haben wir SeeYourHorse gebaut.': 'You know barn life inside out. That’s exactly why we built SeeYourHorse.',
    'Das ist schon gebaut und wartet auf euch.': 'It’s already built and waiting for you.',
    ' Rückfragen': ' questions',
    'Dein Pferd': 'Your horse',
    'gesendet': 'sent',
    'gesehen': 'seen',
    'erledigt': 'done',
    'Erledigt': 'Done',
    ' Als PDF geteilt': ' Shared as PDF',
    'Gemerkt': 'Saved',
    'Merken': 'Save',
    'Willkommen im neuen Stall. Freigaben bestimmst du.': 'Welcome to the new barn. You decide what’s shared.',
    'Nochmal': 'Try again',
    'Ziehen oder Enter drücken': 'Drag or press Enter',
    'Umziehen': 'Move',
    'Helles Design': 'Light theme',
    'Dunkles Design': 'Dark theme',
    'sichtbar': 'visible',
    'gesperrt': 'hidden',
    ' ist für den Hof sichtbar.': ' is visible to the barn.',
    ' ist für den Hof gesperrt.': ' is hidden from the barn.',
    'Pferde in SeeYourHorse': 'horses on SeeYourHorse',
    'Höfe verbunden': 'barns connected',
    '1 Box frei': '1 stall free',
    ' Boxen frei': ' stalls free',
    'Plätze frei': 'Places available',
    'Derzeit belegt': 'Fully booked',
    'Gerade keine freien Plätze gemeldet.': 'No free places reported right now.',
    'Gerade nicht erreichbar, schreib uns an info@seeyourhorse.ch': 'Not reachable right now. Write to us at info@seeyourhorse.ch',
    'Bitte bestätige die Einwilligung.': 'Please confirm your consent.',
    'Wird gesendet': 'Sending',
    'Danke, du bist eingetragen. Eine Bestätigung ist per Mail unterwegs.': 'Thanks, you’re on the list. A confirmation is on its way.'
  };
  function t(de, fr, en) { return FR ? fr : EN ? (en != null ? en : (EN_TEXT[de] != null ? EN_TEXT[de] : de)) : de; }
  // Französisch: Texte der App-Karten (Szenen) über eine Tabelle, längste zuerst.
  var KARTE_FR = [
    ['Heute am Hof', 'Aujourd’hui à l’écurie'], ['Heu gefressen', 'Foin mangé'], ['>ja<', '>oui<'], ['gegeben', 'donnés'],
    ['Zusatzfutter', 'Compléments'], ['Weide', 'Pré'], ['ab 8 Uhr', 'dès 8 h'], ['Fälligkeiten', 'Échéances'],
    ['Impfung Influenza', 'Vaccin grippe'], ['in 12 Tagen', 'dans 12 jours'], ['in 3 Tagen', 'dans 3 jours'],
    ['Wurmkur', 'Vermifuge'], ['erledigt', 'fait'], ['Wunsch an den Hof', 'Demande à l’écurie'],
    ['Bitte heute die Decke drauf', 'Merci de mettre la couverture'], ['Status', 'Statut'], ['>bereit<', '>prête<'], ['>Senden<', '>Envoyer<'],
    ['Chat mit dem Hof', 'Chat avec l’écurie'], ['gerade eben', 'à l’instant'], ['Morgen kommt der Hufschmied um 10 Uhr.', 'Demain, le maréchal passe à 10 h.'],
    ['Danke! ', 'Merci ! '], [' steht bereit.', ' sera prêt.'], ['Super, dann bis morgen.', 'Parfait, à demain.'],
    ['Tierarztmappe', 'Dossier vétérinaire'], ['Steckbrief', 'Fiche'], ['Impfungen und Befunde', 'Vaccins et examens'], ['Mappe teilen', 'Partager le dossier'],
    ['Gute Nacht', 'Bonne nuit'], ['Wir sind bereit.', 'Nous sommes prêts.'], ['>Heute<', '>Aujourd’hui<'], ['Gefressen und draußen', 'Mangé et sorti'], ['Wunsch fait', 'Demande faite'],
    ['Nächster Termin', 'Prochain rendez vous'], ['Hufschmied', 'Maréchal']
  ];
  var KARTE_EN = [
    ['Heute am Hof', 'Today at the barn'], ['Heu gefressen', 'Ate hay'], ['>ja<', '>yes<'], ['gegeben', 'given'],
    ['Zusatzfutter', 'Supplements'], ['Weide', 'Pasture'], ['ab 8 Uhr', 'from 8 am'], ['Fälligkeiten', 'Coming up'],
    ['Impfung Influenza', 'Flu vaccine'], ['in 12 Tagen', 'in 12 days'], ['in 3 Tagen', 'in 3 days'],
    ['Wurmkur', 'Deworming'], ['Wunsch erledigt', 'Request done'], ['erledigt', 'done'], ['Wunsch an den Hof', 'Request to the barn'],
    ['Bitte heute die Decke drauf', 'Please put the rug on today'], ['Status', 'Status'], ['>bereit<', '>ready<'], ['>Senden<', '>Send<'],
    ['Chat mit dem Hof', 'Chat with the barn'], ['gerade eben', 'just now'], ['Morgen kommt der Hufschmied um 10 Uhr.', 'The farrier comes tomorrow at 10.'],
    ['Danke! ', 'Thanks! '], [' steht bereit.', ' will be ready.'], ['Wir sind bereit.', 'We’ll be ready.'], ['Super, dann bis morgen.', 'Great, see you tomorrow.'],
    ['Tierarztmappe', 'Vet file'], ['Steckbrief', 'Profile'], ['Impfungen und Befunde', 'Vaccinations and findings'], ['Mappe teilen', 'Share file'],
    ['Gute Nacht', 'Good night'], ['>Heute<', '>Today<'], ['Gefressen und draußen', 'Fed and turned out'],
    ['Nächster Termin', 'Next appointment'], ['Hufschmied', 'Farrier']
  ];
  function karteFr(html) {
    var tab = FR ? KARTE_FR : EN ? KARTE_EN : null;
    if (!tab) return html;
    tab.forEach(function (x) { html = html.split(x[0]).join(x[1]); });
    return html;
  }
  var SZENE_EN = {
    morgen: { pferd: ['Breakfast', 'The barn taps “fed” and “turned out”. You see it before you’re even up.'], hof: ['Breakfast', 'One entry in “Today at the barn” and every boarder knows. No twenty messages.'] },
    vormittag: { pferd: ['A reminder', 'Farrier and vaccinations: the app reminds you in good time. Free, for all your horses.'], hof: ['Everything planned', 'The stall plan shows who is where. A lock shows what an owner hasn’t shared.'] },
    mittag: { pferd: ['A request', 'Rain is coming. One tap and the barn knows. You see when it’s done.'], hof: ['A request comes in', 'Boarders’ requests land in one place for the team. Accept, do it, done.'] },
    nachmittag: { pferd: ['A quick message', 'Straight to the barn, in real time. No private numbers, no five group chats.'], hof: ['One message for everyone', 'A broadcast instead of ten calls. Everyone sees it right away in the app.'] },
    abend: { pferd: ['The vet is here', 'Everything important in the vet file: profile, due dates and every treatment.'], hof: ['Supplements today', 'Tick off in the evening what needs feeding. Sorted by feeding time and stall.'] },
    nacht: { pferd: ['Good night', 'Everything in view, nothing lost in a chat. You can sleep easy.'], hof: ['Closing time', 'The day is documented, boarders are informed. Lights out in the barn.'] }
  };
  var SZENE_FR = {
    morgen: { pferd: ['Petit déjeuner', 'L’écurie note « mangé » et « dehors ». Tu le vois avant même de te lever.'], hof: ['Petit déjeuner', 'Une saisie dans « Aujourd’hui à l’écurie » et tous les pensionnaires sont informés. Sans vingt messages.'] },
    vormittag: { pferd: ['Un rappel', 'Maréchal et vaccins : l’app te prévient à temps. Gratuit, pour tous tes chevaux.'], hof: ['Tout est planifié', 'Le plan des boxes montre qui est où. Un cadenas indique ce qu’un propriétaire n’a pas partagé.'] },
    mittag: { pferd: ['Une demande', 'Il va pleuvoir. Un geste, et l’écurie est au courant. Tu vois quand c’est fait.'], hof: ['Une demande arrive', 'Les demandes des pensionnaires arrivent au même endroit. Accepter, faire, terminé.'] },
    nachmittag: { pferd: ['Un petit message', 'Directement avec l’écurie, en temps réel. Sans numéros privés ni cinq groupes.'], hof: ['Un message pour tous', 'Un message collectif au lieu de dix appels. Chacun le voit tout de suite.'] },
    abend: { pferd: ['Le vétérinaire est là', 'Tout l’essentiel dans le dossier vétérinaire : fiche, échéances et tous les soins.'], hof: ['Compléments du jour', 'Le soir, cocher ce qu’il faut donner. Trié par repas et par box.'] },
    nacht: { pferd: ['Bonne nuit', 'Tout est sous contrôle, rien ne se perd dans le chat. Tu peux dormir tranquille.'], hof: ['Fin de journée', 'La journée est documentée, les pensionnaires informés. Lumière éteinte à l’écurie.'] }
  };
  function merk(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  function lies(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function zg() { var z = root.getAttribute('data-zg'); return z === 'hof' || z === 'dienst' ? z : 'pferd'; }

  // ── Name des Pferdes ────────────────────────────────────────────────────
  var name = (lies('syh-name') || '').slice(0, 24);
  function nm(leer) { return name || leer; }
  function setzeName(n) {
    n = String(n || '').replace(/[<>]/g, '').trim().slice(0, 24);
    name = n;
    $$('[data-name]').forEach(function (el) { el.textContent = n ? (el.getAttribute('data-vor') || '') + n + (el.getAttribute('data-nach') || '') : (el.getAttribute('data-leer') || ''); });
    merk('syh-name', n || null);
  }
  setzeName(name);
  var nf = $('[data-namefeld]');
  if (nf) {
    var inp = $('input', nf);
    if (name) inp.value = name;
    inp.addEventListener('input', function () { setzeName(inp.value); });
    nf.addEventListener('submit', function (e) {
      e.preventDefault(); setzeName(inp.value);
      var z = $('#kennst'); if (z) z.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' });
    });
  }

  // ── Gruß nach Tageszeit ─────────────────────────────────────────────────
  var h = new Date().getHours();
  var gruss = $('[data-gruss]');
  if (gruss) gruss.textContent = h < 5 ? t('Noch wach? Schön, dass du da bist.', 'Encore debout ? Ravis de te voir.') : h < 11 ? t('Guten Morgen.', 'Bonjour.') : h < 17 ? t('Schön, dass du da bist.', 'Ravis de te voir ici.') : h < 22 ? t('Guten Abend.', 'Bonsoir.') : t('Noch spät im Stall?', 'Encore tard à l’écurie ?');

  // ── Ton (Hufgetrappel per WebAudio, standardmäßig aus) ──────────────────
  var tonAn = lies('syh-ton') === 'an', ctx = null;
  function huf(n) {
    if (!tonAn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      for (var i = 0; i < (n || 4); i++) {
        var t = ctx.currentTime + i * 0.13 + (i % 2) * 0.04;
        var len = 0.05, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
        for (var j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / d.length, 3);
        var src = ctx.createBufferSource(); src.buffer = buf;
        var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650 + Math.random() * 300;
        var g = ctx.createGain(); g.gain.value = 0.5;
        src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
      }
    } catch (e) {}
  }
  $$('[data-ton]').forEach(function (b) {
    var malen = function () { b.setAttribute('aria-pressed', tonAn ? 'true' : 'false'); b.setAttribute('aria-label', tonAn ? t('Ton ausschalten', 'Couper le son') : t('Ton einschalten', 'Activer le son')); };
    malen();
    b.addEventListener('click', function () { tonAn = !tonAn; merk('syh-ton', tonAn ? 'an' : null); malen(); huf(4); });
  });

  // ── Hufabdruck auf Knöpfen ──────────────────────────────────────────────
  if (!ruhig) document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    var r = b.getBoundingClientRect();
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'huf'); s.setAttribute('viewBox', '0 0 32 32'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<use href="#shoe"/>';
    s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
    b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
  });

  // ── Fortschritt als Reitbahn ────────────────────────────────────────────
  var bahn = $('.bahn');
  if (bahn) {
    var i_ = $('i', bahn), b_ = $('b', bahn), lauf = false;
    var rechne = function () {
      lauf = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, scrollY / max) : 0;
      i_.style.width = (p * 100) + '%'; b_.style.left = (p * 100) + '%';
      b_.style.opacity = p > 0.01 ? 1 : 0;
    };
    addEventListener('scroll', function () { if (!lauf) { lauf = true; requestAnimationFrame(rechne); } }, { passive: true });
    rechne();
  }

  // ── Easter Egg: dreimal aufs Logo ───────────────────────────────────────
  var klicks = [];
  $$('[data-logo]').forEach(function (l) {
    l.addEventListener('click', function () {
      var t = Date.now(); klicks = klicks.filter(function (x) { return t - x < 900; }); klicks.push(t);
      if (klicks.length >= 3 && !ruhig) {
        klicks = [];
        var p = document.createElement('div'); p.className = 'pony'; p.setAttribute('aria-hidden', 'true');
        p.innerHTML = '<svg viewBox="0 0 64 64"><use href="#i-pony"/></svg>';
        document.body.appendChild(p); huf(8); setTimeout(function () { p.remove(); }, 2700);
      }
    });
  });

  // ── Kapitel 1: Wischkarten ──────────────────────────────────────────────
  var KARTEN_FR = {
    pferd: [
      { q: 'C’était quand, le dernier vaccin ?', f: 'Rappels', w: 'Erinnerungen' },
      { q: 'Mon cheval est il sorti aujourd’hui ?', f: 'Aujourd’hui à l’écurie', w: 'Kommunikation mit dem Hof' },
      { q: 'Merci de mettre la couverture aujourd’hui.', f: 'Demandes à l’écurie', w: 'Kommunikation mit dem Hof' },
      { q: 'On déménage et tout est perdu.', f: 'Changement d’écurie', w: 'Stallwechsel' },
      { q: 'Le vétérinaire veut tout voir d’un coup d’œil.', f: 'Dossier vétérinaire', w: 'Unterlagen an einem Ort' },
      { q: 'Qui voit quoi de mon cheval, au juste ?', f: 'Partages', w: '' }
    ],
    hof: [
      { q: 'Quel box est encore libre ?', f: 'Plan des boxes' },
      { q: 'Dix groupes, et personne ne lit.', f: 'Chat et tableau' },
      { q: 'Chacun demande comment va son cheval.', f: 'Aujourd’hui à l’écurie' },
      { q: 'Qui s’occupe des compléments aujourd’hui ?', f: 'Compléments du jour' },
      { q: 'Créer chaque pensionnaire à la main ? Surtout pas.', f: 'Import et invitations' },
      { q: 'Ai je le droit d’enregistrer ces données ?', f: 'Partages' }
    ]
  };
  var KARTEN_EN = {
    pferd: [
      { q: 'When was the last vaccination again?', f: 'Reminders', w: 'Erinnerungen' },
      { q: 'Was my horse turned out today?', f: 'Today at the barn', w: 'Kommunikation mit dem Hof' },
      { q: 'Please put the rug on today.', f: 'Requests to the barn', w: 'Kommunikation mit dem Hof' },
      { q: 'We’re moving barns and everything is lost.', f: 'Changing barns', w: 'Stallwechsel' },
      { q: 'The vet wants to see everything at a glance.', f: 'Vet file', w: 'Unterlagen an einem Ort' },
      { q: 'Who actually sees what about my horse?', f: 'Sharing', w: '' }
    ],
    hof: [
      { q: 'Which stall is still free?', f: 'Stall plan' },
      { q: 'Ten group chats, and nobody reads them.', f: 'Chat and notice board' },
      { q: 'Everyone asks separately how their horse is doing.', f: 'Today at the barn' },
      { q: 'Who is doing the supplements today?', f: 'Supplements today' },
      { q: 'Add every boarder by hand? No thanks.', f: 'Import and invitations' },
      { q: 'Am I even allowed to store this data?', f: 'Sharing' }
    ]
  };
  var KARTEN_DIENST = {
    en: [
      { q: 'New clients only find me by word of mouth.', f: 'Directory listing' },
      { q: 'Barns in my area don’t know me yet.', f: 'Visible on the map' },
      { q: 'My number gets passed around on scraps of paper.', f: 'Contact in your listing' },
      { q: 'Clients have to look me up every time.', f: 'Saved by clients' }
    ],
    de: [
      { q: 'Neue Kunden finden mich nur über Mundpropaganda.', f: 'Eintrag im Verzeichnis' },
      { q: 'Höfe in meiner Region kennen mich noch gar nicht.', f: 'Auf der Karte sichtbar' },
      { q: 'Meine Nummer geht von Zettel zu Zettel.', f: 'Kontakt im Eintrag' },
      { q: 'Kunden suchen mich jedes Mal neu.', f: 'Bei Kunden gemerkt' }
    ],
    fr: [
      { q: 'Les nouveaux clients me trouvent seulement par le bouche à oreille.', f: 'Fiche dans l’annuaire' },
      { q: 'Les écuries de ma région ne me connaissent pas encore.', f: 'Visible sur la carte' },
      { q: 'Mon numéro passe de papier en papier.', f: 'Contact sur la fiche' },
      { q: 'Les clients me cherchent à chaque fois.', f: 'Gardé par les clients' }
    ]
  };
  var KARTEN = {
    pferd: [
      { q: 'Wann war nochmal die letzte Impfung?', f: 'Erinnerungen', w: 'Erinnerungen' },
      { q: 'War mein Pferd heute draußen?', f: 'Heute am Hof', w: 'Kommunikation mit dem Hof' },
      { q: 'Bitte heute die Decke drauf.', f: 'Wünsche an den Hof', w: 'Kommunikation mit dem Hof' },
      { q: 'Wir ziehen um und alles ist weg.', f: 'Stallwechsel', w: 'Stallwechsel' },
      { q: 'Der Tierarzt will alles auf einen Blick.', f: 'Tierarztmappe', w: 'Unterlagen an einem Ort' },
      { q: 'Wer sieht eigentlich was von meinem Pferd?', f: 'Freigaben', w: '' }
    ],
    hof: [
      { q: 'Welche Box ist eigentlich noch frei?', f: 'Stallplan' },
      { q: 'Zehn Gruppen, und keiner liest mit.', f: 'Chat und Aushang' },
      { q: 'Jeder fragt einzeln, wie es dem Pferd geht.', f: 'Heute am Hof' },
      { q: 'Wer kümmert sich heute ums Zusatzfutter?', f: 'Zusatzfutter heute' },
      { q: 'Alle Einsteller einzeln anlegen? Bloß nicht.', f: 'Import und Einladungen' },
      { q: 'Darf ich die Daten überhaupt speichern?', f: 'Freigaben' }
    ]
  };
  var stapel = $('[data-stapel]'), wisch = $('[data-wisch]'), ausw = $('[data-auswertung]');
  var ja = [], offen = [];
  function stapelBauen() {
    if (!stapel) return;
    ja = []; offen = (zg() === 'dienst' ? KARTEN_DIENST[LANG] : (FR ? KARTEN_FR : EN ? KARTEN_EN : KARTEN)[zg()]).slice();
    wisch.hidden = false; ausw.hidden = true;
    stapel.innerHTML = offen.map(function (k, i) {
      return '<div class="karte" tabindex="' + (i === 0 ? 0 : -1) + '" aria-label="' + esc(k.q) + '">' +
        '<span class="stempel ja">' + t('Kenn ich', 'Je connais') + '</span><span class="stempel nein">' + t('Nicht bei mir', 'Pas chez moi') + '</span>' +
        '<span class="nr">' + (i + 1) + t(' von ', ' sur ') + offen.length + '</span><p class="q">' + esc(k.q) + '</p><span class="nr">' + esc(k.f) + '</span></div>';
    }).join('');
    ziehbar();
  }
  function oben() { return $('.karte:not(.weg-ja):not(.weg-nein)', stapel); }
  function entscheide(kennt) {
    var k = oben(); if (!k) return;
    var daten = offen.shift();
    if (kennt) ja.push(daten);
    k.classList.add(kennt ? 'weg-ja' : 'weg-nein');
    setTimeout(function () { k.remove(); var n = oben(); if (n) { n.tabIndex = 0; ziehbar(); } else auswerten(); }, ruhig ? 0 : 320);
  }
  function auswerten() {
    wisch.hidden = true; ausw.hidden = false;
    var titel = $('[data-auswertung-titel]'), text = $('[data-auswertung-text]'), tags = $('[data-auswertung-tags]');
    if (!ja.length) {
      titel.textContent = zg() === 'dienst' ? t('Dein Kalender ist schon voll.', 'Ton agenda est déjà plein.') : zg() === 'hof' ? t('Dein Stall läuft schon rund.', 'Ton écurie tourne déjà bien.') : t('Du hast alles im Griff.', 'Tu as tout en main.');
      text.textContent = t('Dann zeigen wir dir gern, was SeeYourHorse sonst noch kann.', 'Alors découvre ce que SeeYourHorse peut faire d’autre.');
      tags.innerHTML = '';
    } else {
      titel.textContent = zg() === 'dienst' ? t('Das bringt dir dein Eintrag:', 'Voici ce que ta fiche t’apporte :') : zg() === 'hof' ? t('Das würde deinem Stall am meisten helfen:', 'Voici ce qui aiderait le plus ton écurie :') : (name ? t(name + ' und dir hilft am meisten:', 'Ce qui vous aidera le plus, ' + name + ' et toi :', 'What will help you and ' + name + ' most:') : t('Dir und deinem Pferd hilft am meisten:', 'Ce qui vous aidera le plus, ton cheval et toi :'));
      text.textContent = ja.length >= 4 ? t('Du kennst den Alltag genau. Genau dafür haben wir SeeYourHorse gebaut.', 'Tu connais bien le quotidien. C’est exactement pour ça que nous avons créé SeeYourHorse.') : t('Das ist schon gebaut und wartet auf euch.', 'C’est déjà construit et ça vous attend.');
      tags.innerHTML = ja.map(function (k) { return '<span>' + esc(k.f) + '</span>'; }).join('');
      // Warteliste vorbelegen: erster passender Wunsch.
      var w = ja.filter(function (k) { return k.w; })[0];
      var sel = $('[data-wl-feld="wunsch"]');
      if (w && sel) sel.value = w.w;
    }
    if (!ruhig) ausw.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
  }
  function ziehbar() {
    var k = oben(); if (!k || k._ziehbar) return; k._ziehbar = true;
    var x0 = null, dx = 0;
    k.addEventListener('pointerdown', function (e) { x0 = e.clientX; dx = 0; k.setPointerCapture(e.pointerId); k.style.transition = 'none'; });
    k.addEventListener('pointermove', function (e) {
      if (x0 == null) return; dx = e.clientX - x0;
      k.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)';
      $('.stempel.ja', k).style.opacity = Math.max(0, Math.min(1, dx / 90));
      $('.stempel.nein', k).style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    var los = function () {
      if (x0 == null) return; x0 = null; k.style.transition = '';
      if (Math.abs(dx) > 90) { k.style.transform = ''; entscheide(dx > 0); }
      else { k.style.transform = ''; $$('.stempel', k).forEach(function (s) { s.style.opacity = 0; }); }
    };
    k.addEventListener('pointerup', los); k.addEventListener('pointercancel', los);
    k.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); entscheide(true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); entscheide(false); }
    });
  }
  if (stapel) {
    $('[data-wisch-ja]').addEventListener('click', function () { entscheide(true); });
    $('[data-wisch-nein]').addEventListener('click', function () { entscheide(false); });
    $('[data-wisch-neu]').addEventListener('click', stapelBauen);
    stapelBauen();
  }

  // Rechner für Höfe (Schätzung, so beschriftet)
  var rr = $('[data-rechner]');
  if (rr) {
    var rn = function () {
      var n = Number(rr.value) || 0;
      $('[data-rechner-n]').textContent = n;
      $('[data-rechner-aus]').textContent = (n * 3).toLocaleString(t('de-DE', 'fr-CH')) + t(' Rückfragen', ' questions');
    };
    rr.addEventListener('input', rn); rn();
  }

  // ── Kapitel 2: Ein Tag mit … ────────────────────────────────────────────
  var OK = '<svg class="ico" aria-hidden="true"><use href="#i-check"/></svg>';
  var AV = '<span class="av"><svg class="ico" aria-hidden="true"><use href="#i-horse"/></svg></span>';
  var SZENEN = [
    { id: 'morgen', uhr: '6:30', sky: '#F6DCC0', sonne: '#F2B84B', y: '68%',
      pferd: ['Frühstück', 'Der Hof tippt kurz „gefressen“ und „draußen“. Du siehst es, noch bevor du aufstehst.'],
      hof: ['Frühstück', 'Einmal „Heute am Hof“ eintragen, und jeder Einsteller weiß Bescheid. Ohne zwanzig Nachrichten.'],
      karte: function () { return '<div class="kopf">' + AV + '<div>Heute am Hof<small>' + esc(nm(t('Dein Pferd', 'Ton cheval'))) + '</small></div></div>' +
        '<div class="z">Heu gefressen <span class="ok">' + OK + 'ja</span></div><div class="z">Zusatzfutter <span class="ok">' + OK + 'gegeben</span></div><div class="z">Weide <span class="ok">' + OK + 'ab 8 Uhr</span></div>'; } },
    { id: 'vormittag', uhr: '9:00', sky: '#EEE6CF', sonne: '#F5C760', y: '30%',
      pferd: ['Eine Erinnerung', 'Hufschmied und Impfung meldet die App rechtzeitig. Gratis, für alle deine Pferde.'],
      hof: ['Alles im Plan', 'Der Stallplan zeigt, wer wo steht. Ein Schloss an der Box zeigt, was ein Besitzer nicht freigegeben hat.'],
      karte: function () { return '<div class="kopf">' + AV + '<div>Fälligkeiten<small>' + esc(nm(t('Dein Pferd', 'Ton cheval'))) + '</small></div></div>' +
        '<div class="z">Hufschmied <span class="ok">in 3 Tagen</span></div><div class="z">Impfung Influenza <span class="warn">in 12 Tagen</span></div><div class="z">Wurmkur <span class="ok">' + OK + 'erledigt</span></div>'; } },
    { id: 'mittag', uhr: '12:00', sky: '#DCE7EC', sonne: '#F8D46A', y: '10%',
      pferd: ['Ein Wunsch', 'Es soll regnen. Ein Tippen, und der Hof weiß Bescheid. Du siehst, wann es erledigt ist.'],
      hof: ['Ein Wunsch kommt rein', 'Wünsche der Einsteller landen gesammelt beim Team. Annehmen, erledigen, fertig.'],
      karte: function () { return '<div class="kopf">' + AV + '<div>Wunsch an den Hof<small>' + esc(nm(t('Dein Pferd', 'Ton cheval'))) + '</small></div></div>' +
        '<div class="z">Bitte heute die Decke drauf</div><div class="z">Status <span class="ok" data-wstatus>bereit</span></div>' +
        '<button class="btn btn-primary act" type="button" data-wsenden>Senden</button>'; },
      an: function (el) {
        var b = $('[data-wsenden]', el), st = $('[data-wstatus]', el);
        b.addEventListener('click', function () {
          b.disabled = true; st.textContent = t('gesendet', 'envoyée');
          setTimeout(function () { st.textContent = t('gesehen', 'vue'); }, 900);
          setTimeout(function () { st.innerHTML = OK + t('erledigt', 'faite'); b.textContent = t('Erledigt', 'Faite'); huf(2); }, 1900);
        });
      } },
    { id: 'nachmittag', uhr: '17:00', sky: '#EBD9B5', sonne: '#EFA04A', y: '42%',
      pferd: ['Kurz geschrieben', 'Direkt mit dem Hof, in Echtzeit. Ohne private Nummern und ohne fünf Gruppen.'],
      hof: ['Eine Nachricht an alle', 'Rundnachricht statt Rundruf. Jeder sieht sie sofort in der App.'],
      karte: function () { return '<div class="kopf"><span class="av"><svg class="ico" aria-hidden="true"><use href="#i-chat"/></svg></span><div>Chat mit dem Hof<small>gerade eben</small></div></div>' +
        '<div class="bl" data-b>Morgen kommt der Hufschmied um 10 Uhr.</div><div class="bl me" data-b>Danke! ' + (name ? esc(name) + ' steht bereit.' : 'Wir sind bereit.') + '</div><div class="bl" data-b>Super, dann bis morgen.</div>'; },
      an: function (el) {
        if (ruhig) return;
        $$('[data-b]', el).forEach(function (b, i) { b.style.opacity = 0; setTimeout(function () { b.style.transition = 'opacity .4s'; b.style.opacity = 1; }, 300 + i * 700); });
      } },
    { id: 'abend', uhr: '19:00', sky: '#C98A63', sonne: '#E8743B', y: '78%',
      pferd: ['Der Tierarzt ist da', 'Alles Wichtige als Tierarztmappe: Steckbrief, Fälligkeiten und alle Behandlungen.'],
      hof: ['Zusatzfutter heute', 'Abends abhaken, was zu füttern ist. Nach Fütterungszeit und Box sortiert.'],
      karte: function () { return '<div class="kopf"><span class="av"><svg class="ico" aria-hidden="true"><use href="#i-doc"/></svg></span><div>Tierarztmappe<small>' + esc(nm(t('Dein Pferd', 'Ton cheval'))) + '</small></div></div>' +
        '<div class="z">Steckbrief <span class="ok">' + OK + '</span></div><div class="z">Impfungen und Befunde <span class="ok">' + OK + '</span></div>' +
        '<button class="btn btn-primary act" type="button" data-mappe>Mappe teilen</button>'; },
      an: function (el) { var b = $('[data-mappe]', el); b.addEventListener('click', function () { b.innerHTML = OK + t(' Als PDF geteilt', ' Partagé en PDF'); b.disabled = true; }); } },
    { id: 'nacht', uhr: '22:00', sky: '#1E2433', sonne: '#EDE7D2', y: '14%',
      pferd: ['Gute Nacht', 'Alles im Blick, nichts im Chatverlauf verloren. Du kannst beruhigt schlafen.'],
      hof: ['Feierabend', 'Der Tag ist dokumentiert, die Einsteller sind informiert. Licht aus im Stall.'],
      karte: function () { return '<div class="kopf">' + AV + '<div>Gute Nacht' + (name ? ', ' + esc(name) : '') + '<small>Heute</small></div></div>' +
        '<div class="z">Gefressen und draußen <span class="ok">' + OK + '</span></div><div class="z">Wunsch erledigt <span class="ok">' + OK + '</span></div><div class="z">Nächster Termin <span class="ok">Hufschmied</span></div>'; } }
  ];
  var tag = $('#tag'), leiste = $('[data-zeitleiste]'), szeneEl = $('[data-szene]'), aktiv = 0, auto = null, angefasst = false;
  function zeige(i) {
    aktiv = (i + SZENEN.length) % SZENEN.length;
    var modus = zg() === 'dienst' ? 'pferd' : zg();   // Kapitel ist für Dienstleister ausgeblendet
    var s = SZENEN[aktiv], tx = FR ? SZENE_FR[s.id][modus] : EN ? SZENE_EN[s.id][modus] : s[modus];
    tag.setAttribute('data-zeit', s.id === 'abend' ? 'abend' : s.id === 'nacht' ? 'nacht' : 'tag');
    var him = $('.himmel', tag);
    him.style.setProperty('--sky', s.sky); him.style.setProperty('--sonne', s.sonne); him.style.setProperty('--sonne-y', s.y);
    $$('button', leiste).forEach(function (b, j) { b.setAttribute('aria-pressed', j === aktiv ? 'true' : 'false'); b.setAttribute('aria-selected', j === aktiv ? 'true' : 'false'); });
    szeneEl.innerHTML = '<div><span class="uhr">' + s.uhr + t(' Uhr', ' h') + '</span><h3>' + esc(tx[0]) + '</h3><p>' + esc(tx[1]) + '</p></div>' +
      '<div class="app-karte">' + karteFr(s.karte()) + '</div>';
    if (s.an) s.an(szeneEl);
  }
  if (tag) {
    leiste.innerHTML = SZENEN.map(function (s, i) { return '<button type="button" role="tab" data-i="' + i + '">' + s.uhr + '</button>'; }).join('');
    $$('button', leiste).forEach(function (b) {
      b.addEventListener('click', function () { angefasst = true; zeige(Number(b.getAttribute('data-i'))); });
    });
    szeneEl.addEventListener('pointerdown', function () { angefasst = true; });
    // Start passend zur Uhrzeit.
    zeige(h < 8 ? 0 : h < 11 ? 1 : h < 15 ? 2 : h < 18 ? 3 : h < 21 ? 4 : 5);
    // Läuft von selbst weiter, solange sichtbar und niemand eingreift.
    if (!ruhig && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        clearInterval(auto);
        if (e[0].isIntersecting) auto = setInterval(function () { if (!angefasst && !document.hidden) zeige(aktiv + 1); }, 6500);
      }, { threshold: 0.4 }).observe(tag);
    }
  }

  // Weiche Pferd/Hof wirkt auch hier: Karten und Szene neu.
  new MutationObserver(function () { stapelBauen(); if (tag) zeige(aktiv); }).observe(root, { attributes: true, attributeFilter: ['data-zg'] });

  $$('[data-merken]').forEach(function (b) {
    b.addEventListener('click', function () {
      var an = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', an ? 'true' : 'false');
      var txt = an ? t('Gemerkt', 'Gardé') : t('Merken', 'Garder');
      if (b.classList.contains('dl-herz')) b.setAttribute('aria-label', txt); else b.textContent = txt;
      if (an) huf(2);
    });
  });

  // ── Kapitel 4: Umzug zum Ziehen ─────────────────────────────────────────
  var umzug = $('[data-umzug]'), akte = $('[data-akte]'), ziel = $('[data-ziel]');
  function umziehen() {
    if (!umzug || umzug.classList.contains('fertig')) return;
    var schmal = matchMedia('(max-width: 860px)').matches;
    if (schmal) { ziel.appendChild(akte); }
    else {
      akte.classList.add('landet');
      akte.style.left = (ziel.offsetLeft + (ziel.offsetWidth - akte.offsetWidth) / 2) + 'px';
      akte.style.top = '112px';
    }
    umzug.classList.add('fertig'); ziel.classList.remove('ziel');
    $('.griff', akte).textContent = t('Willkommen im neuen Stall. Freigaben bestimmst du.', 'Bienvenue dans la nouvelle écurie. C’est toi qui décides des partages.');
    huf(6);
    var k = $('[data-umzug-knopf]'); if (k) { k.textContent = t('Nochmal', 'Recommencer'); }
  }
  function zurueck() {
    umzug.classList.remove('fertig'); akte.classList.remove('landet');
    if (akte.parentNode !== umzug) umzug.appendChild(akte);
    akte.style.left = ''; akte.style.top = ''; $('.griff', akte).textContent = t('Ziehen oder Enter drücken', 'Faire glisser ou appuyer sur Entrée');
    $('[data-umzug-knopf]').textContent = t('Umziehen', 'Déménager');
  }
  if (umzug) {
    $('[data-umzug-knopf]').addEventListener('click', function () { umzug.classList.contains('fertig') ? zurueck() : umziehen(); });
    akte.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); umziehen(); } });
    var start = null;
    akte.addEventListener('pointerdown', function (e) {
      if (umzug.classList.contains('fertig') || matchMedia('(max-width: 860px)').matches) return;
      akte.setPointerCapture(e.pointerId); akte.classList.add('zieht'); akte.classList.remove('landet');
      start = { x: e.clientX, y: e.clientY, l: akte.offsetLeft, t: akte.offsetTop };
    });
    akte.addEventListener('pointermove', function (e) {
      if (!start) return;
      akte.style.left = (start.l + e.clientX - start.x) + 'px'; akte.style.top = (start.t + e.clientY - start.y) + 'px';
      var a = akte.getBoundingClientRect(), z = ziel.getBoundingClientRect();
      ziel.classList.toggle('ziel', a.left + a.width / 2 > z.left);
    });
    var loslassen = function () {
      if (!start) return; start = null; akte.classList.remove('zieht');
      if (ziel.classList.contains('ziel')) umziehen();
      else { akte.classList.add('landet'); akte.style.left = ''; akte.style.top = ''; }
    };
    akte.addEventListener('pointerup', loslassen); akte.addEventListener('pointercancel', loslassen);
  }


  // ── Kapitel 6: Abschluss nach dem Eintragen ─────────────────────────────
  document.addEventListener('syh:eingetragen', function () {
    var sb = $('[data-startbox]'); if (sb) sb.classList.add('da');
    huf(8);
    if (ruhig) return;
    var k = document.createElement('div'); k.className = 'konfetti'; k.setAttribute('aria-hidden', 'true');
    var farben = ['#D9B65A', '#C9A44A', '#E6D59A', '#8FA36B', '#B07A2A'];
    for (var i = 0; i < 70; i++) {
      var s = document.createElement('i');
      s.style.left = Math.random() * 100 + 'vw'; s.style.background = farben[i % farben.length];
      s.style.animationDelay = Math.random() * 0.8 + 's'; s.style.transform = 'rotate(' + (Math.random() * 180) + 'deg)';
      k.appendChild(s);
    }
    document.body.appendChild(k); setTimeout(function () { k.remove(); }, 3600);
  });
  // ══ W9: Stall-Suche, Pferdekarte, Einladen ══════════════════════════════
  // #193 Staging: wie in site.js, staging.… ohne eingetragene Werte bleibt ohne Datenbank.
  var STAGING9 = /^staging\./i.test(location.hostname);
  var SB9 = STAGING9 ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';
  var KEY9 = STAGING9 ? 'sb_publishable_j9XqtX2jQHrwQ9L9zHoPMg_bcq0PKNk' : 'sb_publishable_RMFpoTqMxFXBMzRtiPbegA_6Afv53Y0'; // öffentlicher Publishable Key
  function rpc9(fn, args) {
    return fetch(SB9 + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY9, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  var BASIS = LANG === 'fr' ? 'https://seeyourhorse.ch/fr.html' : LANG === 'en' ? 'https://seeyourhorse.ch/en.html' : 'https://seeyourhorse.ch/';
  function teilen(text, url) {
    if (navigator.share) return navigator.share({ title: 'SeeYourHorse', text: text, url: url }).catch(function () {});
    return kopieren(url);
  }
  function kopieren(text) {
    if (navigator.clipboard) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }

  // ── „Ist mein Stall schon dabei?“ ──────────────────────────────────────
  var sc = $('[data-stallcheck]'), scErg = $('[data-sc-ergebnis]');
  if (sc) sc.addEventListener('submit', function (e) {
    e.preventDefault();
    var nameS = $('#sc-name').value.trim(), plz = $('#sc-plz').value.replace(/\D/g, '');
    if (nameS.length < 3 || !/^[0-9]{4,5}$/.test(plz)) {
      scErg.className = 'sc-ergebnis is-hinweis';
      scErg.textContent = t('Bitte den Namen des Stalls und die Postleitzahl eingeben.', 'Indique le nom de l’écurie et le code postal.', 'Please enter the barn name and postcode.');
      return;
    }
    scErg.className = 'sc-ergebnis'; scErg.textContent = t('Einen Moment …', 'Un instant …', 'One moment …');
    rpc9('website_stall_check', { p_name: nameS, p_plz: plz }).then(function (r) {
      scErg.textContent = '';
      var h = document.createElement('div'), p = document.createElement('p'), b;
      h.className = 'sc-zahl';
      if (r && r.dabei) {
        scErg.className = 'sc-ergebnis is-ja';
        h.textContent = t('Dein Stall ist schon dabei.', 'Ton écurie est déjà là.', 'Your barn is already here.');
        p.textContent = t('Trag dich ein und verbinde dich mit dem Einladungscode deines Hofs.', 'Inscris toi et connecte toi avec le code d’invitation de ton écurie.', 'Sign up and connect using your barn’s invite code.');
      } else if (r && r.interesse) {
        scErg.className = 'sc-ergebnis is-ja';
        h.innerHTML = '<b></b> ' + t('Einsteller aus diesem Stall warten schon.', 'propriétaires de cette écurie attendent déjà.', 'boarders from this barn are already waiting.');
        $('b', h).textContent = String(r.interesse);
        p.textContent = t('Je mehr dabei sind, desto eher macht dein Hof mit.', 'Plus vous êtes nombreux, plus vite ton écurie suivra.', 'The more of you join, the sooner your barn will too.');
      } else {
        scErg.className = 'sc-ergebnis is-leer';
        h.textContent = t('Noch nicht genug aus deinem Stall.', 'Pas encore assez de monde de ton écurie.', 'Not enough people from your barn yet.');
        p.textContent = t('Sei die erste Person und lade deine Stallkollegen ein.', 'Sois la première personne et invite tes amis d’écurie.', 'Be the first and invite your barn friends.');
      }
      scErg.appendChild(h); scErg.appendChild(p);
      b = document.createElement('div'); b.className = 'sc-knoepfe';
      var w = document.createElement('a'); w.className = 'btn btn-primary'; w.href = '#warteliste'; w.textContent = t('Auf die Warteliste', 'Liste d’attente', 'Join the waitlist');
      var s2 = document.createElement('button'); s2.type = 'button'; s2.className = 'btn btn-ghost'; s2.textContent = t('Stallkollegen einladen', 'Inviter mes amis d’écurie', 'Invite barn friends');
      s2.addEventListener('click', function () {
        teilen(t('Ist unser Stall bei SeeYourHorse dabei? Schau mal:', 'Notre écurie est elle sur SeeYourHorse ? Regarde :', 'Is our barn on SeeYourHorse? Take a look:'), BASIS);
      });
      b.appendChild(w); b.appendChild(s2); scErg.appendChild(b);
    }).catch(function () {
      scErg.className = 'sc-ergebnis is-hinweis';
      scErg.textContent = t('Gerade nicht erreichbar. Bitte versuche es später noch einmal.', 'Indisponible pour le moment. Réessaie plus tard.', 'Not reachable right now. Please try again later.');
    });
  });

  // ── Pferdekarte (Canvas, nur im Browser) ───────────────────────────────
  var cv = $('#pk-canvas');
  if (cv) {
    var FARBE = { fuchs: '#B4612B', brauner: '#6B4226', rappe: '#23211C', schimmel: '#D9D6CE', falbe: '#C9A66B', schecke: '#7A5236' };
    var farbe = 'fuchs';
    var pkName = $('[data-pk-name]'), pkHalt = $('[data-pk-haltung]');
    if (name) pkName.value = name;
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 80px "Bricolage Grotesque"'), document.fonts.load('500 40px Inter')]).catch(function () {}) : Promise.resolve();
    function kopf(ctx, x, y, s, f) {
      // Pferdekopf im Profil (Hals, Ohr, Stirn, Maul), Koordinaten in einem 400 x 450 Feld
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      function umriss() {
        ctx.beginPath();
        ctx.moveTo(60, 450);
        ctx.bezierCurveTo(70, 330, 100, 220, 168, 98);
        ctx.lineTo(176, 38);
        ctx.bezierCurveTo(186, 52, 198, 70, 206, 90);
        ctx.bezierCurveTo(250, 110, 300, 180, 336, 254);
        ctx.bezierCurveTo(352, 286, 346, 318, 314, 324);
        ctx.bezierCurveTo(288, 330, 264, 314, 244, 302);
        ctx.bezierCurveTo(222, 292, 206, 302, 202, 322);
        ctx.bezierCurveTo(196, 360, 210, 410, 232, 450);
        ctx.closePath();
      }
      umriss(); ctx.fillStyle = f; ctx.fill();
      ctx.save(); umriss(); ctx.clip();
      // sanftes Licht auf der Stirn
      var gl = ctx.createLinearGradient(150, 80, 330, 300);
      gl.addColorStop(0, 'rgba(255,255,255,.18)'); gl.addColorStop(1, 'rgba(0,0,0,.12)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, 400, 450);
      if (farbe === 'schecke') { ctx.fillStyle = '#F3F0E7'; ctx.beginPath(); ctx.ellipse(130, 360, 70, 95, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(300, 260, 40, 26, 0.9, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      // Mähne entlang des Halses
      ctx.beginPath();
      ctx.moveTo(168, 98); ctx.bezierCurveTo(100, 220, 70, 330, 60, 450);
      ctx.lineTo(28, 450); ctx.bezierCurveTo(40, 330, 75, 205, 150, 92); ctx.closePath();
      ctx.fillStyle = farbe === 'schimmel' ? '#B9B4A8' : farbe === 'falbe' ? '#3b2f22' : 'rgba(20,16,10,.55)'; ctx.fill();
      // Auge, Nüster, Maullinie
      var dunkel = farbe === 'rappe' ? '#8a8473' : '#1d1b16';
      ctx.fillStyle = dunkel;
      ctx.beginPath(); ctx.ellipse(236, 150, 9, 7, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(322, 288, 7, 4.5, 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = dunkel; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(312, 312); ctx.quadraticCurveTo(296, 316, 284, 310); ctx.stroke();
      ctx.restore();
    }
    function zeichnen() {
      var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#FBF9F3'; ctx.fillRect(0, 0, W, H);
      var g = ctx.createLinearGradient(0, 70, 0, 1010);
      g.addColorStop(0, '#E6E8D8'); g.addColorStop(1, '#D4CEB9');
      ctx.fillStyle = g; ctx.fillRect(70, 70, W - 140, 940);
      ctx.save(); ctx.beginPath(); ctx.rect(70, 70, W - 140, 940); ctx.clip();
      // Sonne und zwei Hügel, alles innerhalb des Fotos
      ctx.fillStyle = 'rgba(242,184,75,.55)'; ctx.beginPath(); ctx.arc(820, 250, 70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(70,86,49,.16)'; ctx.beginPath(); ctx.moveTo(70, 860); ctx.bezierCurveTo(300, 760, 560, 800, 1010, 720); ctx.lineTo(1010, 1010); ctx.lineTo(70, 1010); ctx.fill();
      ctx.fillStyle = 'rgba(70,86,49,.24)'; ctx.beginPath(); ctx.moveTo(70, 930); ctx.bezierCurveTo(380, 850, 700, 900, 1010, 840); ctx.lineTo(1010, 1010); ctx.lineTo(70, 1010); ctx.fill();
      kopf(ctx, 250, 330, 1.52, FARBE[farbe]);
      ctx.restore();
      var n = (pkName.value.trim() || t('Dein Pferd', 'Ton cheval', 'Your horse')).slice(0, 24);
      ctx.fillStyle = '#232219'; ctx.textAlign = 'left';
      ctx.font = '800 ' + (n.length > 12 ? 74 : 96) + 'px "Bricolage Grotesque", system-ui, sans-serif';
      ctx.fillText(n, 90, 1130);
      var fTxt = ($('[data-farbe="' + farbe + '"]') || {}).textContent || '';
      var hTxt = pkHalt.options[pkHalt.selectedIndex] ? pkHalt.options[pkHalt.selectedIndex].text : '';
      ctx.font = '500 40px Inter, system-ui, sans-serif'; ctx.fillStyle = '#6C6857';
      ctx.fillText([fTxt, hTxt].filter(Boolean).join(' · '), 92, 1195);
      ctx.font = '600 34px Inter, system-ui, sans-serif'; ctx.fillStyle = '#465631';
      ctx.fillText(t('Gehört mir. Ich entscheide.', 'Il m’appartient. Je décide.', 'Mine. I decide.'), 92, 1275);
      ctx.textAlign = 'right'; ctx.fillStyle = '#9A9482'; ctx.font = '500 30px Inter, system-ui, sans-serif';
      ctx.fillText('seeyourhorse.ch', W - 92, 1275);
    }
    $$('.pk-farbe').forEach(function (b) {
      b.addEventListener('click', function () {
        farbe = b.getAttribute('data-farbe');
        $$('.pk-farbe').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        zeichnen();
      });
    });
    pkName.addEventListener('input', zeichnen); pkHalt.addEventListener('change', zeichnen);
    // Name aus dem Einstieg übernehmen
    var nf2 = $('#pferdname'); if (nf2) nf2.addEventListener('input', function () { if (!pkName.dataset.eigen) { pkName.value = nf2.value; zeichnen(); } });
    pkName.addEventListener('input', function () { pkName.dataset.eigen = '1'; });
    fonts.then(zeichnen); zeichnen();
    function blob() { return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/png'); }); }
    function dateiname() { return 'seeyourhorse-' + ((pkName.value.trim() || 'pferd').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-').replace(/^-|-$/g, '') || 'pferd') + '.png'; }
    $('[data-pk-speichern]').addEventListener('click', function () {
      blob().then(function (b) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = dateiname();
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        huf(2);
      });
    });
    var teilKnopf = $('[data-pk-teilen]');
    try { if (navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] })) teilKnopf.hidden = false; } catch (e) {}
    teilKnopf.addEventListener('click', function () {
      blob().then(function (b) {
        var f = new File([b], dateiname(), { type: 'image/png' });
        navigator.share({ files: [f], title: 'SeeYourHorse', text: t('Mein Pferd gehört mir. Ich entscheide.', 'Mon cheval m’appartient. Je décide.', 'My horse belongs to me. I decide.') }).catch(function () {});
      });
    });
  }

  // ══ W10: Datengrafik, „So würde ich teilen“ (Hofcheck jetzt in site.js) ═══
  // Datengrafik: eine Verbindung antippen
  var dg = $('.datengrafik');
  if (dg) $$('[data-rel]', dg).forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.getAttribute('data-rel');
      dg.setAttribute('data-rel-aktiv', r);
      $$('[data-rel]', dg).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('[data-rel-text]', dg).forEach(function (p) { p.hidden = p.getAttribute('data-rel-text') !== r; });
    });
  });

  // „So würde ich teilen“: aktuelle Schalter der Demo als Bild
  var ft = $('[data-frg-teilen]');
  if (ft) ft.addEventListener('click', function () {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d');
    x.fillStyle = '#F3F0E7'; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = '#465631'; x.fillRect(0, 0, 1080, 14);
    x.fillStyle = '#374528'; x.font = '600 34px Inter, system-ui, sans-serif'; x.fillText(t('SO TEILE ICH MIT MEINEM HOF', 'VOICI CE QUE JE PARTAGE', 'HERE’S WHAT I SHARE'), 90, 170);
    var nm = name || t('Mein Pferd', 'Mon cheval', 'My horse');
    x.fillStyle = '#232219'; x.font = '800 ' + (nm.length > 12 ? 84 : 110) + 'px "Bricolage Grotesque", system-ui, sans-serif'; x.fillText(nm, 86, 300);
    var y = 420;
    $$('.sw[data-bereich]').forEach(function (sw) {
      var an = sw.getAttribute('aria-checked') === 'true';
      x.fillStyle = an ? '#E6E8D8' : '#FBEFD9';
      x.beginPath(); if (x.roundRect) x.roundRect(86, y, 908, 150, 30); else x.rect(86, y, 908, 150); x.fill();
      x.fillStyle = '#232219'; x.font = '700 52px "Bricolage Grotesque", system-ui, sans-serif'; x.fillText(sw.getAttribute('data-label') || '', 130, y + 92);
      x.textAlign = 'right'; x.fillStyle = an ? '#374528' : '#8F5F1E'; x.font = '600 40px Inter, system-ui, sans-serif';
      x.fillText(an ? t('sichtbar', 'visible', 'visible') : t('gesperrt', 'bloqué', 'hidden'), 950, y + 90);
      x.textAlign = 'left'; y += 180;
    });
    x.fillStyle = '#465631'; x.font = '600 38px Inter, system-ui, sans-serif'; x.fillText(t('Mein Pferd gehört mir. Ich entscheide.', 'Mon cheval m’appartient. Je décide.', 'My horse belongs to me. I decide.'), 90, 1230);
    x.fillStyle = '#9A9482'; x.font = '500 32px Inter, system-ui, sans-serif'; x.fillText('seeyourhorse.ch', 90, 1285);
    c.toBlob(function (b) {
      var f = 'seeyourhorse-freigaben.png';
      try {
        var file = new File([b], f, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'SeeYourHorse' }).catch(function () {}); return; }
      } catch (e) {}
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }, 'image/png');
  });


  // W10: Rechner für Fälligkeiten (nur im Browser, nichts wird gespeichert)
  var fz = $('[data-faellig]'), fe = $('[data-fr-ergebnis]');
  if (fz && fe) {
    var leerText = fe.textContent;
    var fmtD = function (d) { return d.toLocaleDateString(t('de-DE', 'fr-CH', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }); };
    var rechne10 = function () {
      var heute = new Date(); heute.setHours(0, 0, 0, 0);
      var liste = $$('[data-fr]', fz).map(function (z) {
        var v = $('[data-fr-datum]', z).value; if (!v) return null;
        var d = new Date(v + 'T00:00:00'), n = Number($('[data-fr-n]', z).value) || 1;
        if ($('[data-fr-e]', z).value === 'w') d.setDate(d.getDate() + 7 * n); else d.setMonth(d.getMonth() + n);
        return { name: $('.fr-name', z).textContent, d: d, tage: Math.round((d - heute) / 86400000) };
      }).filter(Boolean).sort(function (a, b) { return a.d - b.d; });
      fe.textContent = '';
      if (!liste.length) { var l0 = document.createElement('li'); l0.className = 'fr-leer'; l0.textContent = leerText; fe.appendChild(l0); return; }
      liste.forEach(function (x) {
        var li = document.createElement('li'), b = document.createElement('b'), sp = document.createElement('span');
        b.textContent = x.name;
        var wann = x.tage < 0 ? t('seit ' + (-x.tage) + ' Tagen fällig', 'en retard de ' + (-x.tage) + ' jours', (-x.tage) + ' days overdue')
          : x.tage === 0 ? t('heute', 'aujourd’hui', 'today')
          : t('in ' + x.tage + ' Tagen', 'dans ' + x.tage + ' jours', 'in ' + x.tage + ' days');
        sp.textContent = fmtD(x.d) + ' · ' + wann;
        if (x.tage < 0) li.className = 'ueberfaellig';
        li.appendChild(b); li.appendChild(sp); fe.appendChild(li);
      });
    };
    fz.addEventListener('input', rechne10); fz.addEventListener('change', rechne10);
  }

})();
