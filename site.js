/* SeeYourHorse Website (W5): gemeinsames Verhalten für alle Seiten.
 * Kein Framework. Jede Funktion prüft selbst, ob ihre Elemente auf der Seite sind.
 *   Thema (hell/dunkel), Kopfzeile beim Scrollen, Einblenden, Weiche Einsteller/Hof,
 *   Freigabe-Demo, Stallwechsel-Erzählung, dynamische Inhalte aus Supabase
 *   (Zahlen, Neuigkeiten, Höfe), Warteliste mit Zusatzfeldern.
 * localStorage nur für die Thema-Wahl (Komfort je Besucher), immer in try/catch.
 */
(function () {
    // Passwort vergessen: Landet ein Reset-Link (Standardlink von Supabase) auf der Startseite oder in der Web-App,
    // weil die Redirect-Liste ihn nicht kannte, geht es mit dem Token weiter auf die Seite „Neues Passwort“.
    try {
        var h = location.hash || '';
        if (/^https?:$/.test(location.protocol) && !/passwort-neu\.html$/.test(location.pathname)
            && ((/(^|[#&])type=recovery(&|$)/.test(h) && /access_token=/.test(h)) || /error_code=otp_expired/.test(h))) {
            var host = /^staging\./i.test(location.hostname) ? 'https://staging.seeyourhorse.ch' : 'https://seeyourhorse.ch';
            location.replace(host + '/passwort-neu.html' + h);
        }
    } catch (e) {}
})();

(function () {
  'use strict';
  // #193 Staging: staging.… nutzt das Staging-Projekt, sonst Produktion. Ohne Staging-Werte
  // bleibt Staging ohne Datenbank (nie Produktion). Werte wie in Paddock.Supabase (Script.js).
  var STAGING = /^staging\./i.test(location.hostname);
  var SB = STAGING ? 'https://glzfobtdeawqbhobsjfv.supabase.co' : 'https://mirqucytbdtnabtaonpb.supabase.co';
  var KEY = STAGING ? 'sb_publishable_j9XqtX2jQHrwQ9L9zHoPMg_bcq0PKNk' : 'sb_publishable_RMFpoTqMxFXBMzRtiPbegA_6Afv53Y0'; // öffentlicher Publishable Key, wie in der App
  var root = document.documentElement;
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
    'Fast geschafft. Bitte bestätige deine Anmeldung über den Link in unserer Mail.': 'Almost done. Please confirm your sign-up with the link in our email.'
  };
  function t(de, fr, en) { return FR ? fr : EN ? (en != null ? en : (EN_TEXT[de] != null ? EN_TEXT[de] : de)) : de; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rpc(fn, args) {
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {})
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function rest(pfad) {
    return fetch(SB + '/rest/v1/' + pfad, { headers: { apikey: KEY } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  // ── W12: Inhalte, die erst mit Freigabe erscheinen ─────────────────────────
  // APP_STORE_URL: Link zur App im App Store, sobald sie live ist (sonst bleibt der Knopf verborgen).
  // STIMMEN: nur echte, freigegebene Zitate. Keine Namen von Personen, Ställen oder Pferden;
  // „wer“ ist Rolle und Region, z. B. { de: 'Endlich…', fr: '…', en: '…', wer: { de: 'Einstellerin, Aargau', … } }.
  var APP_STORE_URL = '';
  var STIMMEN = [];
  (function () {
    var app = $('[data-appstore]');
    if (app && /^https:\/\/apps\.apple\.com\//.test(APP_STORE_URL)) { app.href = APP_STORE_URL; app.target = '_blank'; app.hidden = false; }
    var sec = $('[data-stimmen]'), liste = $('[data-stimmen-liste]');
    if (!sec || !liste) return;
    var html = STIMMEN.map(function (s) {
      var text = s[LANG] || s.de, wer = s.wer && (s.wer[LANG] || s.wer.de);
      if (!text) return '';
      return '<figure class="stimme"><blockquote>' + esc(text) + '</blockquote>' + (wer ? '<figcaption>' + esc(wer) + '</figcaption>' : '') + '</figure>';
    }).join('');
    if (html) { liste.innerHTML = html; sec.hidden = false; }
  })();

  // ── W11: Messen ohne Cookies ───────────────────────────────────────────────
  // Nur Tageszähler je Seite, Ereignis und Sprache (public.website_zaehlen). Keine Kennung,
  // nichts im Browser gespeichert, jedes Ereignis höchstens einmal je Seitenaufruf.
  // Nicht gezählt: Vorschau und lokale Kopien, „Do Not Track“, „Global Privacy Control“.
  var zaehle = (function () {
    var pfad = location.pathname.replace(/\/+$/, '/');
    var seite = /hof(-fr|-en)?\.html$/.test(pfad) ? 'hof' : /ratgeber/.test(pfad) ? 'ratgeber'
      : /islandpferde/.test(pfad) ? 'islandpferde' : /danke/.test(pfad) ? 'danke'
      : /^\/(index\.html|fr\.html|en\.html)?$/.test(pfad) ? 'start' : null;
    var aus = !seite || !/(^|\.)seeyourhorse\.ch$/.test(location.hostname) ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
    var schon = {};
    return function (ereignis) {
      if (aus || schon[ereignis]) return;
      schon[ereignis] = true;
      try {
        fetch(SB + '/rest/v1/rpc/website_zaehlen', {
          method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_seite: seite, p_ereignis: ereignis, p_sprache: LANG })
        }).catch(function () {});
      } catch (e) { /* Zählen ist nie wichtiger als die Seite */ }
    };
  })();
  zaehle('aufruf');
  var ZAEHL_KLICKS = [
    ['[data-zg-btn="pferd"]', 'weiche_pferd'], ['[data-zg-btn="hof"]', 'weiche_hof'], ['[data-zg-btn="dienst"]', 'weiche_dienst'],
    ['[data-hc-los]', 'hofcheck'], ['[data-pk-teilen],[data-pk-speichern]', 'pferdekarte'],
    ['[data-frg-teilen]', 'freigabe_teilen'], ['[data-ein-teilen],[data-ein-kopieren]', 'einladen']
  ];
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    ZAEHL_KLICKS.forEach(function (z) { if (e.target.closest(z[0])) zaehle(z[1]); });
  }, true);
  document.addEventListener('submit', function (e) { if (e.target.closest && e.target.closest('[data-stallcheck]')) zaehle('stall_check'); }, true);
  document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('[data-faellig]')) zaehle('rechner'); }, true);
  document.addEventListener('play', function (e) { if (e.target.closest && e.target.closest('[data-clip]')) zaehle('clip'); }, true);
  document.addEventListener('focusin', function (e) { if (e.target.id === 'wl-email') zaehle('warteliste_offen'); });
  document.addEventListener('syh:eingetragen', function () { zaehle('eingetragen'); });

  // Erst laden, wenn der Abschnitt in die Nähe kommt.
  function wennSichtbar(el, fn) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return fn();
    // Versteckte Abschnitte haben keine Fläche: den nächsten sichtbaren davor beobachten.
    var ziel = el;
    while (ziel && ziel.hidden) ziel = ziel.previousElementSibling;
    if (!ziel) return fn();
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { io.disconnect(); fn(); }
    }, { rootMargin: '600px 0px' });
    io.observe(ziel);
  }

  // ── Darstellung (W13): Automatisch, Hell, Dunkel im Footer ─────────────────
  // Gemerkt in localStorage syh-theme (nur Komfort, siehe Kopf jeder Seite).
  function themaWahl() { try { return localStorage.getItem('syh-theme') || 'auto'; } catch (e) { return 'auto'; } }
  function themaZeigen() { var w = themaWahl(); $$('[data-thema]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-thema') === w ? 'true' : 'false'); }); }
  $$('[data-thema]').forEach(function (b) {
    b.addEventListener('click', function () {
      var w = b.getAttribute('data-thema');
      var setze = function () { if (w === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', w); themaZeigen(); };
      try { if (w === 'auto') localStorage.removeItem('syh-theme'); else localStorage.setItem('syh-theme', w); } catch (e) {}
      if (document.startViewTransition && !ruhig) document.startViewTransition(setze); else setze();
    });
  });
  themaZeigen();

  // ── Kopfzeile ──────────────────────────────────────────────────────────
  var header = $('.kopf');
  if (header) {
    var tick = false;
    var pruefe = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); tick = false; };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(pruefe); } }, { passive: true });
    pruefe();
  }

  // ── Einblenden ─────────────────────────────────────────────────────────
  var rev = $$('[data-reveal], .reveal');
  if (!('IntersectionObserver' in window) || ruhig) rev.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    rev.forEach(function (e) { io.observe(e); });
  }

  var params = new URLSearchParams(location.search);

  // W17: Kanal-Kennung aus ?q= (insta, tiktok, flyer, mail …) für diesen Besuch merken. Sie geht mit
  // der Warteliste als quelle mit (z. B. "/?q=insta") und hängt an Links mit data-q. Die Link-in-Bio-Seite
  // setzt mit data-q-standard einen Rückfall (bio). Umfragen: Kennung nur, wenn das Formular ein
  // Feld dafür hat (UMFRAGE_QUELLE_FELD, entry-ID aus dem Vorbefüll-Link von Google Forms).
  var UMFRAGE_QUELLE_FELD = { einsteller: '', hof: '', dienstleister: '' };
  var KANAL = (function () {
    var gut = /^[a-z0-9-]{2,20}$/, q = (params.get('q') || '').toLowerCase();
    if (!gut.test(q)) { try { q = sessionStorage.getItem('syh-q') || ''; } catch (e) { q = ''; } }
    if (!gut.test(q)) { var st = document.querySelector('[data-q-standard]'); q = st ? st.getAttribute('data-q-standard') : ''; }
    if (!gut.test(q)) return null;
    try { sessionStorage.setItem('syh-q', q); } catch (e) {}
    return q;
  })();
  if (KANAL) $$('a[data-q]').forEach(function (a) {
    try {
      var u = new URL(a.getAttribute('href'), location.href), feld = UMFRAGE_QUELLE_FELD[a.getAttribute('data-umfrage')];
      if (a.hasAttribute('data-umfrage')) { if (!feld) return; u.searchParams.set('usp', 'pp_url'); u.searchParams.set(feld, KANAL); }
      else u.searchParams.set('q', KANAL);
      a.setAttribute('href', u.origin === location.origin ? u.pathname + u.search + u.hash : u.toString());
    } catch (e) {}
  });

  // ── Freigabe-Demo ──────────────────────────────────────────────────────
  $$('.sw[data-bereich]').forEach(function (sw) {
    sw.addEventListener('click', function () {
      var an = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', an ? 'true' : 'false');
      var li = $('.hofsicht [data-bereich="' + sw.getAttribute('data-bereich') + '"]');
      if (li) {
        li.classList.toggle('zu', !an);
        var st = $('.st-text', li); if (st) st.textContent = an ? t('sichtbar', 'visible') : t('gesperrt', 'bloqué');
        li.classList.remove('flash'); void li.offsetWidth; if (!ruhig) li.classList.add('flash');
      }
      var live = $('#demo-live');
      if (live) live.textContent = (sw.getAttribute('data-label') || '') + (an ? t(' ist für den Hof sichtbar.', ' : visible pour l’écurie.') : t(' ist für den Hof gesperrt.', ' : bloqué pour l’écurie.'));
    });
  });


  // Freigabe-Demo führt sich einmal selbst vor, sobald sie sichtbar wird (nicht bei reduzierter Bewegung, nicht nach eigener Bedienung).
  var demoSicht = $('.hofsicht'), demoBenutzt = false;
  $$('.sw[data-bereich]').forEach(function (sw) { sw.addEventListener('pointerdown', function () { demoBenutzt = true; }); });
  if (demoSicht && !ruhig && 'IntersectionObserver' in window) {
    var demoSw = $('.sw[data-bereich="dokumente"]');
    new IntersectionObserver(function (en, o) {
      if (!en[0].isIntersecting || !demoSw) return;
      o.disconnect();
      setTimeout(function () { if (!demoBenutzt) demoSw.click(); }, 900);
      setTimeout(function () { if (!demoBenutzt) demoSw.click(); }, 2600);
    }, { threshold: 0.6 }).observe(demoSicht);
  }

  // ── Dynamisch: Zahlen (erst ab Mindestzahl, sonst bleibt der Abschnitt aus) ──
  var zahlenEl = $('[data-dyn="zahlen"]');
  wennSichtbar(zahlenEl, function () {
    rpc('website_zahlen').then(function (z) {
      if (!z || (z.pferde == null && z.hoefe == null)) return;
      var html = '';
      if (z.pferde != null) html += '<div class="stat"><b data-zaehle="' + Number(z.pferde) + '">0</b><span>' + t('Pferde in SeeYourHorse', 'chevaux dans SeeYourHorse') + '</span></div>';
      if (z.hoefe != null) html += '<div class="stat"><b data-zaehle="' + Number(z.hoefe) + '">0</b><span>' + t('Höfe verbunden', 'écuries connectées') + '</span></div>';
      $('.stats', zahlenEl).innerHTML = html;
      zahlenEl.hidden = false;
      $$('[data-zaehle]', zahlenEl).forEach(function (b) {
        var ziel = Number(b.getAttribute('data-zaehle')) || 0;
        var fmt = function (n) { return n.toLocaleString(t('de-DE', 'fr-CH')); };
        if (ruhig) { b.textContent = fmt(ziel); return; }
        var t0 = performance.now();
        var schritt = function (t) {
          var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
          b.textContent = fmt(Math.round(ziel * e));
          if (p < 1) requestAnimationFrame(schritt);
        };
        requestAnimationFrame(schritt);
      });
    }).catch(function () {});
  });

  // ── Dynamisch: Neuigkeiten ─────────────────────────────────────────────
  var newsEl = $('[data-dyn="neuigkeiten"]');
  wennSichtbar(newsEl, function () {
    rest('neuigkeiten?select=titel,text,datum&veroeffentlicht=eq.true&order=datum.desc&limit=5').then(function (liste) {
      if (!liste || !liste.length) return;
      $('.news', newsEl).innerHTML = liste.map(function (n) {
        var d = new Date(n.datum + 'T12:00:00');
        return '<article><time datetime="' + esc(n.datum) + '">' + esc(d.toLocaleDateString(t('de-DE', 'fr-CH'), { day: '2-digit', month: 'long', year: 'numeric' })) +
          '</time><div><h3>' + esc(n.titel) + '</h3><p>' + esc(n.text) + '</p></div></article>';
      }).join('');
      newsEl.hidden = false;
    }).catch(function () {});
  });

  // W13j: Footer-Link „Was ist neu“ nur, wenn es veröffentlichte Einträge gibt (eine kleine Abfrage, erst wenn der Footer sichtbar ist).
  var neuLink = $('[data-neu-link]');
  if (neuLink) wennSichtbar($('.fuss'), function () {
    rest('neuigkeiten?select=datum&veroeffentlicht=eq.true&limit=1').then(function (l) { if (l && l.length) neuLink.hidden = false; }).catch(function () {});
  });

  // ── Dynamisch: Höfe mit freien Boxen (nur Höfe mit Zustimmung) ─────────
  var hoefeEl = $('[data-dyn="hoefe"]');
  var HALTUNG = EN ? { box: 'Stall', paddockbox: 'Stall with paddock', paddock: 'Paddock', offenstall: 'Open barn', weide: 'Pasture', aktivstall: 'Active barn' }
               : FR ? { box: 'Box', paddockbox: 'Box avec paddock', paddock: 'Paddock', offenstall: 'Stabulation libre', weide: 'Pré', aktivstall: 'Écurie active' }
                   : { box: 'Box', paddockbox: 'Paddockbox', paddock: 'Paddock', offenstall: 'Offenstall', weide: 'Weide', aktivstall: 'Aktivstall' };
  var HOFTYP = EN ? { pensionsstall: 'Boarding barn', reitschule: 'Riding school', reitverein: 'Riding club', privatstall: 'Private barn', turnierstall: 'Competition barn', gestuet: 'Stud farm' }
              : FR ? { pensionsstall: 'Pension', reitschule: 'École d’équitation', reitverein: 'Club', privatstall: 'Écurie privée', turnierstall: 'Écurie de concours', gestuet: 'Haras' }
                  : { pensionsstall: 'Pensionsstall', reitschule: 'Reitschule', reitverein: 'Reitverein', privatstall: 'Privatstall', turnierstall: 'Turnierstall', gestuet: 'Gestüt' };
  wennSichtbar(hoefeEl, function () {
    rpc('website_hoefe').then(function (liste) {
      if (!liste || !liste.length) return;
      var nurFrei = false;
      var malen = function () {
        var l = liste.filter(function (h) { return !nurFrei || h.plaetze_frei; });
        $('.hoefe', hoefeEl).innerHTML = l.map(function (h) {
          var chips = [HOFTYP[h.hoftyp] || ''].concat((h.haltung || []).map(function (x) { return HALTUNG[x] || x; }))
            .filter(Boolean).slice(0, 4).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
          var frei = h.freie_boxen > 0 ? (h.freie_boxen === 1 ? t('1 Box frei', '1 box libre') : h.freie_boxen + t(' Boxen frei', ' boxes libres'))
            : h.plaetze_frei ? t('Plätze frei', 'Places libres') : t('Derzeit belegt', 'Complet pour le moment');
          return '<div class="hofkarte"><h3>' + esc(h.name) + '</h3>' + (h.ort ? '<div class="ort">' + esc(h.ort) + '</div>' : '') +
            '<div class="chips">' + chips + '</div><div class="frei' + (h.plaetze_frei || h.freie_boxen > 0 ? '' : ' voll') + '">' + esc(frei) + '</div></div>';
        }).join('') || '<p class="fine-note">' + t('Gerade keine freien Plätze gemeldet.', 'Aucune place libre signalée pour le moment.') + '</p>';
      };
      $$('.hoefe-filter button', hoefeEl).forEach(function (b) {
        b.addEventListener('click', function () {
          nurFrei = b.getAttribute('data-filter') === 'frei';
          $$('.hoefe-filter button', hoefeEl).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          malen();
        });
      });
      malen();
      hoefeEl.hidden = false;
    }).catch(function () {});
  });

  // W15: Die Unterleiste markiert den Abschnitt, der gerade in der Mitte des Fensters steht.
  (function () {
    var links = $$('.unterleiste-links a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var ziel = {};
    links.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) ziel[el.id] = a; });
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting || !ziel[e.target.id]) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        ziel[e.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(ziel).forEach(function (id) { io.observe(document.getElementById(id)); });
  })();

  // ── Warteliste mit Zusatzfeldern ───────────────────────────────────────
  // W16: Rolle wieder im Formular (Einsteller, Hof, Dienstleister), vorausgewählt nach Seite.
  function zielgruppe() {
    var r = $('#wl-form input[name="zielgruppe"]:checked') || $('#wl-zielgruppe');
    return (r && r.value) || 'einsteller';
  }
  function zusatzFelder() {
    var zg = zielgruppe();
    $$('[data-wl-fuer]').forEach(function (f) {
      var an = f.getAttribute('data-wl-fuer').split(' ').indexOf(zg) >= 0;
      f.hidden = !an;
      $$('select,input', f).forEach(function (x) { x.disabled = !an; });
    });
  }
  zusatzFelder();
  $$('#wl-form input[name="zielgruppe"]').forEach(function (r) { r.addEventListener('change', zusatzFelder); });

  // W9: Einladungscode aus ?ref= merken (nur für diesen Besuch), beim Eintragen mitsenden.
  (function () {
    var r = params.get('ref');
    if (r && /^[0-9a-f]{8}$/.test(r)) { try { sessionStorage.setItem('syh-ref', r); } catch (e) {} }
  })();
  function einladungRef() {
    try { var r = sessionStorage.getItem('syh-ref'); return r && /^[0-9a-f]{8}$/.test(r) ? r : null; } catch (e) { return null; }
  }

  var NICHT_ERREICHBAR = t('Gerade nicht erreichbar, schreib uns an info@seeyourhorse.ch', 'Indisponible pour le moment, écris nous à info@seeyourhorse.ch');
  var form = $('#wl-form');
  var erfolg = $('#wl-erfolg');
  function fehler(feld, text) {
    $('#wl-msg').textContent = text;
    if (feld) { feld.setAttribute('aria-invalid', 'true'); feld.focus(); }
  }
  function erfolgZeigen(adresse) {
    if (!erfolg) { $('#wl-msg').textContent = t('Fast geschafft. Bitte bestätige deine Anmeldung über den Link in unserer Mail.', 'Presque fini. Confirme ton inscription avec le lien dans notre email.'); return; }
    var a = $('[data-wl-adresse]', erfolg); if (a) a.textContent = adresse;
    form.hidden = true; erfolg.hidden = false;
    erfolg.focus();
  }
  if (erfolg) $('[data-wl-nochmal]', erfolg).addEventListener('click', function () {
    erfolg.hidden = true; form.hidden = false; $('#wl-msg').textContent = ''; $('#wl-email').focus();
  });
  if (form) {
    ['#wl-email', '#wl-einwilligung'].forEach(function (s) {
      $(s).addEventListener(s === '#wl-email' ? 'input' : 'change', function () {
        if (this.getAttribute('aria-invalid')) { this.removeAttribute('aria-invalid'); $('#wl-msg').textContent = ''; }
      });
    });
  }
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('#wl-msg'), btn = $('#wl-submit'), mail = $('#wl-email'), adresse = mail.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adresse)) return fehler(mail, t('Bitte gib eine gültige E-Mail-Adresse ein.', 'Merci d’indiquer une adresse email valide.', 'Please enter a valid email address.'));
    if (!$('#wl-einwilligung').checked) return fehler($('#wl-einwilligung'), t('Bitte bestätige die Einwilligung.', 'Merci de confirmer ton consentement.'));
    var daten = {};
    $$('[data-wl-feld]').forEach(function (f) { if (!f.disabled && f.value) daten[f.getAttribute('data-wl-feld')] = f.value; });
    btn.disabled = true; msg.textContent = t('Wird gesendet', 'Envoi en cours');
    fetch(SB + '/functions/v1/warteliste-eintragen', {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adresse, neuigkeiten: !!($('#wl-neuigkeiten') && $('#wl-neuigkeiten').checked), zielgruppe: zielgruppe(), quelle: (location.pathname || '/') + (KANAL ? '?q=' + KANAL : ''),
                             website: ($('#wl-website') || {}).value || '', daten: daten, ref: einladungRef() })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.ok) { msg.textContent = ''; mail.value = ''; erfolgZeigen(adresse); document.dispatchEvent(new CustomEvent('syh:eingetragen', { detail: { code: d.code || null } })); }
        else if (r.status >= 400 && r.status < 500 && d.error) fehler(mail, d.error);
        else msg.textContent = NICHT_ERREICHBAR;
      });
    }).catch(function () { msg.textContent = NICHT_ERREICHBAR; })
      .then(function () { btn.disabled = false; });
  });

  // ══ W13: Rahmen ═══════════════════════════════════════════════════════════
  // Handy-Menü: ganze Seite, Escape oder Link schließt, Fokus bleibt im Menü.
  var menueKnopf = $('[data-menue-auf]'), menue = $('#menue');
  if (menueKnopf && menue) {
    var menueZu = function (fokus) {
      menue.hidden = true; menueKnopf.setAttribute('aria-expanded', 'false'); root.classList.remove('menue-offen');
      menueKnopf.querySelector('.sr').textContent = t('Menü', 'Menu', 'Menu');
      if (fokus) menueKnopf.focus();
    };
    menueKnopf.addEventListener('click', function () {
      var auf = menue.hidden;
      if (!auf) return menueZu(false);
      menue.hidden = false; menueKnopf.setAttribute('aria-expanded', 'true'); root.classList.add('menue-offen');
      menueKnopf.querySelector('.sr').textContent = t('Menü schließen', 'Fermer le menu', 'Close menu');
      var erst = $('a', menue); if (erst) erst.focus();
    });
    menue.addEventListener('click', function (e) { if (e.target.closest('a')) menueZu(false); });
    document.addEventListener('keydown', function (e) {
      if (menue.hidden) return;
      if (e.key === 'Escape') menueZu(true);
      if (e.key === 'Tab') {
        var f = [menueKnopf].concat($$('a', menue)), i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches) menueZu(false); });
  }

  // Footer: auf schmalen Bildschirmen Spalten auf- und zuklappen (wie apple.de).
  var schmal = window.matchMedia('(max-width: 759px)');
  function fussSetzen() {
    $$('[data-fuss-auf]').forEach(function (b) {
      var spalte = b.closest('.fuss-spalte');
      var auf = !schmal.matches;
      b.setAttribute('aria-expanded', auf ? 'true' : 'false'); spalte.classList.toggle('zu', !auf);
    });
  }
  $$('[data-fuss-auf]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!schmal.matches) return;
      var auf = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', auf ? 'true' : 'false'); b.closest('.fuss-spalte').classList.toggle('zu', !auf);
    });
  });
  fussSetzen(); schmal.addEventListener('change', fussSetzen);


  // W13j: Reiter ([data-tabs], role=tab/tabpanel): Tippen oder Pfeiltasten wechseln das Panel.
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    function zeigen(tab, fokus) {
      tabs.forEach(function (t) {
        var an = t === tab;
        t.setAttribute('aria-selected', an ? 'true' : 'false');
        t.tabIndex = an ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !an;
      });
      if (fokus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { zeigen(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        zeigen(tabs[(i + n + tabs.length) % tabs.length], true);
      });
    });
  });

  // W13i: „Film ansehen“ im Kopfbereich springt zum Film und startet ihn (Klick des Nutzers, daher erlaubt).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-film-start]');
    var v = a && document.querySelector('#film video');
    if (!v) return;
    e.preventDefault();
    v.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'center' });
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (x) {}
  });

  // Clips laufen nur, solange sie zu sehen sind; bei reduzierter Bewegung gar nicht (W10).
  var clips = $$('video[data-clip]');
  if (clips.length && !ruhig && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var v = x.target;
        if (x.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { cio.observe(v); });
  }

  // Polaroids auf „Über uns“ nach vorn holen.
  $$('.pola').forEach(function (p) {
    p.addEventListener('click', function () { var war = p.classList.contains('vorn'); $$('.pola').forEach(function (x) { x.classList.remove('vorn'); }); if (!war) p.classList.add('vorn'); });
  });

  // Geräte-Bilder antippen: große Ansicht in einem Dialog (Escape, Klick oder Knopf schließt).
  var grossDlg = null;
  function grossZeigen(img) {
    if (typeof HTMLDialogElement === 'undefined') return;
    if (!grossDlg) {
      grossDlg = document.createElement('dialog'); grossDlg.className = 'gross';
      grossDlg.setAttribute('aria-label', t('Große Ansicht', 'Vue agrandie', 'Large view'));
      grossDlg.innerHTML = '<button type="button" class="gross-zu" aria-label="' + t('Schließen', 'Fermer', 'Close') + '">×</button><img alt="">';
      grossDlg.addEventListener('click', function () { grossDlg.close(); });
      document.body.appendChild(grossDlg);
    }
    var gi = $('img', grossDlg); gi.src = img.currentSrc || img.src; gi.alt = img.alt || '';
    if (typeof grossDlg.showModal === 'function') grossDlg.showModal();
  }
  $$('.sp-geraete .sp-schirm').forEach(function (sc) {
    var im = $('img', sc); if (!im) return;
    sc.setAttribute('role', 'button'); sc.setAttribute('tabindex', '0'); sc.setAttribute('aria-label', t('Bild vergrößern', 'Agrandir l’image', 'View larger'));
    sc.addEventListener('click', function () { grossZeigen(im); });
    sc.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); grossZeigen(im); } });
  });

  // ── Einladen nach dem Eintragen (W9) ──────────────────────────────────────
  function kopieren(text) {
    if (navigator.clipboard) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  function teilen(text, url) {
    if (navigator.share) return navigator.share({ title: 'SeeYourHorse', text: text, url: url }).catch(function () {});
    return kopieren(url);
  }
  var BASIS = FR ? 'https://seeyourhorse.ch/fr.html' : EN ? 'https://seeyourhorse.ch/en.html' : 'https://seeyourhorse.ch/';
  var ein = $('[data-einladen]');
  function einladenZeigen(code) {
    if (!ein || !/^[0-9a-f]{8}$/.test(code || '')) return;
    $('[data-ein-link]').value = BASIS + '?ref=' + code;
    ein.hidden = false;
    var tk = $('[data-ein-teilen]'); if (navigator.share) tk.hidden = false;
    rpc('warteliste_einladungen', { p_code: code }).then(function (n) {
      var z = $('[data-ein-zahl]');
      if (typeof n === 'number' && n > 0) z.textContent = n === 1 ? t('1 Person hat sich schon über deinen Link eingetragen.', '1 personne s’est déjà inscrite via ton lien.', '1 person has already signed up through your link.')
        : t(n + ' Personen haben sich schon über deinen Link eingetragen.', n + ' personnes se sont déjà inscrites via ton lien.', n + ' people have already signed up through your link.');
    }).catch(function () {});
  }
  if (ein) {
    $('[data-ein-kopieren]').addEventListener('click', function () {
      var i = $('[data-ein-link]');
      kopieren(i.value).then(function (ok) {
        if (!ok) { i.select(); }
        var b = $('[data-ein-kopieren]'); var vorher = b.textContent;
        b.textContent = ok ? t('Kopiert', 'Copié', 'Copied') : t('Markiert, jetzt kopieren', 'Sélectionné, copie le', 'Selected, copy it now');
        setTimeout(function () { b.textContent = vorher; }, 1800);
      });
    });
    $('[data-ein-teilen]').addEventListener('click', function () {
      teilen(t('Ich bin auf der Warteliste von SeeYourHorse. Komm mit, dann ist unser Stall schneller dabei:', 'Je suis sur la liste d’attente de SeeYourHorse. Rejoins moi, notre écurie sera là plus vite :', 'I’m on the SeeYourHorse waitlist. Join me so our barn gets there sooner:'), $('[data-ein-link]').value);
    });
    document.addEventListener('syh:eingetragen', function (e) {
      var code = e.detail && e.detail.code;
      if (code) { try { sessionStorage.setItem('syh-mein-code', code); } catch (x) {} einladenZeigen(code); }
    });
    try { var gemerkt = sessionStorage.getItem('syh-mein-code'); if (gemerkt) einladenZeigen(gemerkt); } catch (x) {}
  }

  // ── Hofcheck (W10): Empfehlung wie Paddock.Subscription.recommendTier, ohne Preise ──
  var hc = $('[data-hofcheck]');
  if (hc) {
    var wahl = {};
    $$('[data-hc]', hc).forEach(function (b) {
      b.addEventListener('click', function () {
        var nr = b.getAttribute('data-hc');
        wahl[nr] = b.getAttribute('data-wert');
        $$('[data-hc="' + nr + '"]', hc).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('[data-hc-los]', hc).disabled = !(wahl[1] && wahl[2] && wahl[3]);
      });
    });
    var LANG = FR ? 'fr' : EN ? 'en' : 'de';
    var PAKET = {
      starter: { n: 'Basis', preis: 0, de: 'Pferde und Gesundheit, Stallplan und Boxen, Kalender und Dokumente.', fr: 'Chevaux et santé, plan des boxes, agenda et documents.', en: 'Horses and health, stall plan, calendar and documents.' },
      standard: { n: 'Standard', preis: 79, de: 'Alles aus Basis, dazu Weideplan, Platz und Hallenbuchung, Pensionspakete.', fr: 'Tout Basis, plus plan des prés, réservation carrière et manège, forfaits pension.', en: 'Everything in Basis, plus pasture plan, arena booking and boarding packages.' },
      professional: { n: 'Komplett', preis: 149, de: 'Alles aus Standard, dazu Team und Rollen, Trainer und Reitstunden, Auswertungen.', fr: 'Tout Standard, plus équipe et rôles, entraîneurs et cours, analyses.', en: 'Everything in Standard, plus team and roles, trainers and lessons, insights.' },
      club: { n: 'Premium', preis: 189, de: 'Alles aus Komplett, dazu Vereinsmodul und mehrere Standorte.', fr: 'Tout Komplett, plus module club et plusieurs sites.', en: 'Everything in Komplett, plus club module and several locations.' },
      enterprise: { n: 'Enterprise', de: 'Für große Betriebe und Verbände, persönlich abgestimmt.', fr: 'Pour les grandes structures et fédérations, sur mesure.', en: 'For large operations and associations, tailored with you.' }
    };
    hc.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = 'starter';
      if (wahl[1] === 'sehrgross') p = 'enterprise';
      else if (wahl[2] === 'verein' || wahl[3] === 'standorte') p = 'club';
      else if (wahl[2] === 'schule' || wahl[3] === 'team' || wahl[1] === 'gross') p = 'professional';
      else if (wahl[1] === 'mittel' || wahl[3] === 'buchung') p = 'standard';
      var erg = $('[data-hc-ergebnis]'); erg.hidden = false; erg.textContent = '';
      var k = document.createElement('p'); k.className = 'hc-label'; k.textContent = t('Unsere Empfehlung', 'Notre recommandation', 'Our recommendation');
      var n = document.createElement('div'); n.className = 'hc-paket'; n.textContent = PAKET[p].n;
      var d = document.createElement('p'); d.textContent = PAKET[p][LANG];
      // L1 V3: „ab“-Preis Größe S; über 20 Boxen nennen wir ihn persönlich.
      var pr = PAKET[p].preis, pe = document.createElement('p'); pe.className = 'hc-preis';
      if (pr === 0) pe.textContent = t('Kostenlos', 'Gratuit', 'Free');
      else if (pr && wahl[1] === 'klein') pe.textContent = t('ab ' + pr + ' € im Monat', 'dès ' + pr + ' € par mois', 'from €' + pr + ' per month');
      else if (pr) pe.textContent = t('Preis je nach Größe, wir nennen ihn dir persönlich', 'Prix selon la taille, nous te le donnons personnellement', 'Price depends on size, we tell you personally');
      else pe.textContent = t('Auf Anfrage', 'Sur demande', 'On request');
      var w = document.createElement('div'); w.className = 'sc-knoepfe';
      var a1 = document.createElement('a'); a1.className = 'btn btn-primary'; a1.href = '#warteliste'; a1.textContent = t('Hof vormerken', 'Inscrire mon écurie', 'Register my barn');
      w.appendChild(a1);
      [k, n, pe, d, w].forEach(function (x) { erg.appendChild(x); });
    });
  }
})();
