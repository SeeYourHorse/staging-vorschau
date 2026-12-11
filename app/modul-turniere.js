// SeeYourHorse · Modul Turniere (M1: wird erst beim ersten Aufruf geladen)
// Ausgelagert aus Script.js. Nutzt die globalen Helfer aus Script.js (_escHtml, showToast,
// Paddock.UI, Paddock.Data …). Geladen über Paddock.Modul.nachladen('modul-turniere.js').
Paddock.Turniere = (function() {
    let cache = [];
    let ergCache = [];     // Ergebnisse des aktuell geöffneten Turniers
    let pferdeCache = [];
    let selectedId = null;
    let filter = { q: '', kategorie: 'alle', jahr: 'alle' };

    // P-26: Islandpferdetypische Kategorien (FEIF/IPZV).
    const KAT_LABEL = {
        toelt:         'Tölt (T1/T2/T3)',
        viergang:      'Viergang (V1/V2/V3)',
        fuenfgang:     'Fünfgang (F1/F2)',
        passrennen:    'Passrennen / Speedpass',
        toelt_schritt: 'Tölt-Trial (PP1)',
        gaedinga:      'Gæðingakeppni (A-/B-Flokkur)',
        fizo:          'FIZO / Zuchtbeurteilung',
        sonstige:      'Sonstige'
    };
    const KAT_BADGE = {
        toelt:         'success',
        viergang:      'info',
        fuenfgang:     'warning',
        passrennen:    'default',
        toelt_schritt: 'success',
        gaedinga:      'info',
        fizo:          'warning',
        sonstige:      'default'
    };

    function _fmtDate(s) {
        if (!s) return '—';
        const d = new Date(s);
        return isNaN(d.getTime()) ? s : d.toLocaleDateString('de-DE');
    }
    function _fmtNote(n) {
        if (n == null || n === '') return '—';
        const v = Number(n);
        return isNaN(v) ? '—' : v.toFixed(2);
    }
    function _noteClass(n) {
        if (n == null) return '';
        return n >= 8.5 ? 'is-top' : n >= 8.0 ? 'is-good' : n >= 7.5 ? 'is-ok' : 'is-low';
    }
    function _platzBadge(p) {
        if (p == null || p === '') return '<span style="color:var(--text-muted)">—</span>';
        const cls = p === 1 ? 'is-top' : p === 2 ? 'is-good' : p === 3 ? 'is-ok' : '';
        return `<span class="mono ${cls}" style="font-weight:700;">${p}.</span>`;
    }

    function _toggleView(showDetail) {
        const list = document.getElementById('turn-list-wrap');
        const det  = document.getElementById('turn-detail-wrap');
        if (list) list.style.display = showDetail ? 'none' : 'flex';
        if (det)  det.style.display  = showDetail ? 'flex' : 'none';
    }

    function _populateJahrFilter() {
        const sel = document.getElementById('turn-jahr-filter');
        if (!sel) return;
        const jahre = Array.from(new Set(cache.map(t =>
            (t.datum || '').slice(0, 4)).filter(Boolean))).sort().reverse();
        const keep = filter.jahr;
        sel.innerHTML = '<option value="alle">Alle Jahre</option>' +
            jahre.map(j => `<option value="${j}">${j}</option>`).join('');
        sel.value = jahre.includes(keep) ? keep : 'alle';
    }

    // P-26: Ergebnis-Index (Reiter + Pferd je turnier_id) für Suche.
    function _buildErgIndex() {
        const idx = {};
        try {
            const all = Paddock.Cache.liste('pk_turnier_ergebnisse');
            all.forEach(e => {
                const t = (e.reiter || '') + ' ' + (e.pferd_name || '');
                idx[e.turnier_id] = (idx[e.turnier_id] || '') + ' ' + t;
            });
        } catch(e) {}
        return idx;
    }

    function _filterApply(items) {
        const ergIdx = filter.q ? _buildErgIndex() : null;
        return items.filter(t => {
            if (filter.kategorie !== 'alle' && t.kategorie !== filter.kategorie) return false;
            if (filter.jahr      !== 'alle' && (t.datum || '').slice(0, 4) !== filter.jahr) return false;
            if (filter.q) {
                const q = filter.q.toLowerCase();
                // P-26: Such-Pool erweitert um Veranstaltungsort, Bahntyp,
                // Reiter und Pferd (via Ergebnis-Index).
                const hay = [
                    t.name, t.ort, t.organisator, t.notiz,
                    t.bahntyp, t.ipzv_bezug ? 'ipzv' : '',
                    ergIdx?.[t.id] || ''
                ].join(' ').toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function _renderList() {
        const el = document.getElementById('turn-list');
        if (!el) return;
        _populateJahrFilter();
        const items = _filterApply(cache)
            .sort((a, b) => (b.datum || '').localeCompare(a.datum || ''));
        const sub = document.getElementById('turn-subtitle');
        if (sub) sub.textContent = `${cache.length} Turniere · ${items.length} angezeigt`;
        if (!items.length) {
            Paddock.UI.renderState(el, 'empty', {
                icon:  '<svg class="ico" width="36" height="36"><use href="#ico-medal"/></svg>',
                title: cache.length ? 'Keine Treffer' : 'Noch keine Turniere',
                text:  cache.length ? 'Anderen Filter probieren.' : 'Lege das erste Turnier an, um Ergebnisse zu erfassen.',
                action: cache.length ? null
                    : (Paddock.Guards.darfSchreiben('zucht')
                        ? { label: 'Turnier anlegen', onClick: 'Paddock.Turniere.openCreate()' } : null)
            });
            return;
        }
        // Ergebnis-Anzahl pro Turnier (synchron aus dem Cache, schnell).
        let allErg = [];
        try { allErg = Paddock.Cache.liste('pk_turnier_ergebnisse'); } catch(e) {}
        const ergCount = {};
        allErg.forEach(e => { ergCount[e.turnier_id] = (ergCount[e.turnier_id] || 0) + 1; });

        const rows = items.map(t => ({
            id:    t.id,
            _t:    t,
            name:  t.name,
            datum: t.datum,
            ort:   t.ort || '—',
            kat:   t.kategorie,
            erg:   ergCount[t.id] || 0,
            status: t.status
        }));
        Paddock.UI.DataTable({
            container: el,
            columns: [
                { key: 'name',  label: 'Turnier' },
                { key: 'datum', label: 'Datum', render: r => _fmtDate(r.datum) },
                { key: 'ort',   label: 'Ort' },
                { key: 'kat',   label: 'Kategorie', render: r =>
                    Paddock.UI.Badge(KAT_LABEL[r.kat] || r.kat || '—', KAT_BADGE[r.kat] || 'default') },
                { key: 'erg',   label: 'Ergebnisse', render: r => `<span class="mono">${r.erg}</span>` },
                { key: 'status', label: 'Status', render: r =>
                    Paddock.UI.Badge(
                        r.status === 'beendet' ? 'Beendet' : r.status === 'laufend' ? 'Laufend' : 'Geplant',
                        r.status === 'beendet' ? 'default' : r.status === 'laufend' ? 'success' : 'info') }
            ],
            rows,
            onRowClick: r => Paddock.Turniere.openDetail(r.id)
        });
    }

    function _renderHero(t) {
        const titleEl = document.getElementById('turn-detail-title');
        const subEl   = document.getElementById('turn-detail-sub');
        if (titleEl) titleEl.textContent = t.name;
        if (subEl)   subEl.textContent = `${_fmtDate(t.datum)} · ${t.ort || '—'} · ${KAT_LABEL[t.kategorie] || t.kategorie}`;
        const info = document.getElementById('turn-info');
        if (!info) return;
        const row = (l, v) => `<div class="pk-pferd-info-row">
              <span class="pk-pferd-info-label">${l}</span>
              <span class="pk-pferd-info-value">${v || '—'}</span></div>`;
        const bahnLabel = t.bahntyp === 'oval' ? 'Ovalbahn'
                        : t.bahntyp === 'pass' ? 'Passbahn' : '';
        const ipzvBadge = t.ipzv_bezug ? Paddock.UI.Badge('IPZV/FEIF', 'info') : '';
        info.innerHTML = `
          ${row('Name', _escHtml(t.name))}
          ${row('Datum', _fmtDate(t.datum))}
          ${row('Ort', _escHtml(t.ort))}
          ${row('Disziplin', KAT_LABEL[t.kategorie] || t.kategorie)}
          ${bahnLabel ? row('Bahntyp', bahnLabel) : ''}
          ${row('Veranstalter', `${_escHtml(t.organisator) || '—'} ${ipzvBadge}`)}
          ${row('Status', Paddock.UI.Badge(
              t.status === 'beendet' ? 'Beendet' : t.status === 'laufend' ? 'Laufend' : 'Geplant',
              t.status === 'beendet' ? 'default' : t.status === 'laufend' ? 'success' : 'info'))}
          ${t.notiz ? row('Notiz', _escHtml(t.notiz).replace(/\n/g,'<br>')) : ''}
        `;
    }

    // P-26: Zeit/Geschwindigkeit-Helper für Pass-/Speedpass-Disziplinen.
    function _fmtZeit(sek) {
        if (sek == null || sek === '') return '—';
        const v = Number(sek);
        return isNaN(v) ? '—' : v.toFixed(2) + ' s';
    }
    function _geschwindigkeit(distanzM, zeitSek) {
        if (!distanzM || !zeitSek || Number(zeitSek) <= 0) return null;
        return (Number(distanzM) / Number(zeitSek)) * 3.6;  // m/s → km/h
    }
    function _fmtSpeed(kmh) {
        if (kmh == null) return '';
        return kmh.toFixed(1) + ' km/h';
    }

    function _renderErgebnisse() {
        const el = document.getElementById('turn-ergebnisse');
        if (!el) return;
        if (!ergCache.length) {
            Paddock.UI.renderState(el, 'empty', {
                icon:  '<svg class="ico" width="32" height="32"><use href="#ico-medal"/></svg>',
                title: 'Noch keine Ergebnisse',
                text:  'Erfasse das erste Ergebnis für dieses Turnier.',
                action: Paddock.Guards.darfSchreiben('zucht')
                    ? { label: 'Ergebnis erfassen', onClick: 'Paddock.Turniere.openErgebnis()' } : null
            });
            return;
        }
        const turnier = cache.find(t => t.id === selectedId) || {};
        // P-26: Kontextspezifische Spalten je Kategorie.
        const isPass = turnier.kategorie === 'passrennen';

        const baseCols = [
            { key: 'platz',  label: 'Platz',  render: r => _platzBadge(r.platz) },
            { key: 'pferd',  label: 'Pferd' },
            { key: 'reiter', label: 'Reiter', render: r => r.reiter || '—' },
            { key: 'klasse', label: 'Klasse', render: r => _resolveKlasseLabel(turnier.kategorie, r._e.klasse_code || r._e.klasse) }
        ];
        const noteCol = (key, label) => ({ key, label, render: r => {
            const v = r._e[key];
            return v != null && v !== ''
                ? `<span class="mono ${_noteClass(Number(v))}" style="font-weight:700;">${_fmtNote(v)}</span>`
                : '<span style="color:var(--text-muted)">—</span>';
        }});
        const ergebnisCols = isPass ? [
            { key: 'zeit',  label: 'Zeit',           render: r => _fmtZeit(r._e.zeit_sek) },
            { key: 'speed', label: 'Geschwindigkeit', render: r => {
                const def = _resolveKlasseDef(turnier.kategorie, r._e.klasse_code) || {};
                const v = _geschwindigkeit(def.distanz, r._e.zeit_sek);
                return v != null ? `<span class="mono is-good" style="font-weight:700;">${_fmtSpeed(v)}</span>` : '—';
            }}
        ] : [
            noteCol('vor_note',    'Vor'),
            noteCol('final_note',  'Final'),
            // Legacy-/Hauptnote — wird angezeigt, wenn weder vor noch final gesetzt sind,
            // sonst als „End/Gesamt" interpretiert.
            { key: 'note', label: 'Endnote', render: r => {
                const has = (r._e.note != null && r._e.note !== '');
                if (!has) return '<span style="color:var(--text-muted)">—</span>';
                return `<span class="mono ${_noteClass(Number(r._e.note))}" style="font-weight:700;">${_fmtNote(r._e.note)}</span>`;
            }}
        ];

        const rows = ergCache.map(e => ({
            id: e.id, _e: e,
            platz: e.platzierung,
            pferd: e.pferd_name,
            reiter: e.reiter || '—',
            datum: e.datum
        }));
        Paddock.UI.DataTable({
            container: el,
            columns: [
                ...baseCols,
                ...ergebnisCols,
                { key: 'datum', label: 'Datum', render: r => _fmtDate(r.datum) },
                { key: '_act', label: '', sortable: false, render: r => `
                    <div style="display:flex;gap:4px;justify-content:flex-end;">
                      <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();Paddock.Turniere.openErgebnis('${r.id}')" data-requires-write="pferde">
                        <svg class="ico" width="12" height="12"><use href="#ico-edit"/></svg>
                      </button>
                      <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();Paddock.Turniere.removeErgebnis('${r.id}')" data-requires-write="pferde">
                        <svg class="ico" width="12" height="12"><use href="#ico-trash"/></svg>
                      </button>
                    </div>` }
            ],
            rows
        });
    }

    async function _load() {
        return Paddock.Flow.load({
            container: 'turn-list',
            fetchFn:   async () => {
                const [turn, pf] = await Promise.all([
                    Paddock.Data.turniere.list(),
                    Paddock.Data.pferde.list()
                ]);
                pferdeCache = pf;
                return turn;
            },
            render: (_el, data) => { cache = data; _renderList(); },
            loading: { rows: 3 },
            empty: {
                icon:  '<svg class="ico" width="36" height="36"><use href="#ico-medal"/></svg>',
                title: 'Noch keine Turniere',
                text:  'Lege das erste Turnier an.',
                action: Paddock.Guards.darfSchreiben('zucht')
                    ? { label: 'Turnier anlegen', onClick: 'Paddock.Turniere.openCreate()' } : null
            },
            error: { title: 'Turniere konnten nicht geladen werden', onRetry: 'Paddock.Turniere.refresh()' }
        }).catch(() => {});
    }

    function _openTurnierForm(existing) {
        const titel = existing ? 'Turnier bearbeiten' : 'Turnier anlegen';
        const kat   = existing?.kategorie || 'toelt';
        const stat  = existing?.status    || 'geplant';
        const bahn  = existing?.bahntyp   || 'oval';
        const ipzv  = !!existing?.ipzv_bezug;
        const katOpts = Object.keys(KAT_LABEL)
            .map(k => `<option value="${k}"${k === kat ? ' selected' : ''}>${KAT_LABEL[k]}</option>`).join('');
        const body = `
          ${Paddock.UI.FormField({ id: 'tu-name', label: 'Name', value: existing?.name || '', required: true })}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            ${Paddock.UI.FormField({ id: 'tu-datum', label: 'Datum', type: 'date', value: existing?.datum || '' })}
            ${Paddock.UI.FormField({ id: 'tu-ort',   label: 'Ort (Veranstaltungsort)', value: existing?.ort  || '' })}
          </div>
          <div class="pk-field">
            <label class="pk-field-label" for="tu-kat">Disziplin / Prüfung</label>
            <select class="pk-field-input" id="tu-kat">${katOpts}</select>
            <div class="pk-field-help">FEIF-/IPZV-Disziplinen: Tölt, Viergang, Fünfgang, Pass/Speedpass, Tölt-Trial, Gæðingakeppni, FIZO.</div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            ${Paddock.UI.FormField({ id: 'tu-org', label: 'Veranstalter (Verein/IPZV)', value: existing?.organisator || '' })}
            <div class="pk-field">
              <label class="pk-field-label" for="tu-bahn">Bahntyp</label>
              <select class="pk-field-input" id="tu-bahn">
                <option value="oval"${bahn === 'oval' ? ' selected' : ''}>Ovalbahn</option>
                <option value="pass"${bahn === 'pass' ? ' selected' : ''}>Passbahn</option>
                <option value=""${!bahn ? ' selected' : ''}>—</option>
              </select>
            </div>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.735294rem;color:var(--text-secondary);">
            <input type="checkbox" id="tu-ipzv" ${ipzv ? 'checked' : ''}>
            IPZV-/FEIF-Bezug (offizielle Wertung)
          </label>
          <div class="pk-field">
            <label class="pk-field-label" for="tu-status">Status</label>
            <select class="pk-field-input" id="tu-status">
              <option value="geplant"${stat === 'geplant' ? ' selected' : ''}>Geplant</option>
              <option value="laufend"${stat === 'laufend' ? ' selected' : ''}>Laufend</option>
              <option value="beendet"${stat === 'beendet' ? ' selected' : ''}>Beendet</option>
            </select>
          </div>
          <div class="pk-field">
            <label class="pk-field-label" for="tu-notiz">Notiz</label>
            <textarea class="pk-field-input" id="tu-notiz" rows="3">${_escHtml(existing?.notiz || '')}</textarea>
          </div>
          <div class="pk-field-err" id="tu-err" style="display:none;"></div>`;
        const modal = Paddock.UI.Modal.open({
            title: titel, body,
            footer: `<button class="btn btn-ghost" onclick="Paddock.UI.Modal.close()">Abbrechen</button>
                     <button class="btn btn-primary" id="tu-save">Speichern</button>${existing
                       ? `<button class="btn btn-ghost" id="tu-del" style="margin-left:auto;color:var(--state-error);">Löschen</button>` : ''}`,
            width: 540
        });
        modal.querySelector('#tu-save').addEventListener('click', async () => {
            const errEl = modal.querySelector('#tu-err');
            const err = (m) => { errEl.textContent = m; errEl.style.display = 'block'; };
            const data = {
                name:        modal.querySelector('#tu-name').value.trim(),
                datum:       modal.querySelector('#tu-datum').value,
                ort:         modal.querySelector('#tu-ort').value.trim(),
                kategorie:   modal.querySelector('#tu-kat').value,
                organisator: modal.querySelector('#tu-org').value.trim(),
                status:      modal.querySelector('#tu-status').value,
                notiz:       modal.querySelector('#tu-notiz').value.trim(),
                // P-26: zusätzliche Inselsport-Felder.
                bahntyp:     modal.querySelector('#tu-bahn').value || null,
                ipzv_bezug:  modal.querySelector('#tu-ipzv').checked
            };
            if (!data.name) { err('Name ist Pflicht'); return; }
            try {
                if (existing) {
                    await Paddock.Data.turniere.update(existing.id, data);
                    showToast('Turnier gespeichert');
                } else {
                    const neu = await Paddock.Data.turniere.create(data);
                    selectedId = neu.id;
                }
                Paddock.UI.Modal.close();
                await _load();
                if (selectedId) {
                    const t = cache.find(x => x.id === selectedId);
                    if (t) { _toggleView(true); _renderHero(t); await _loadErg(); }
                }
            } catch(e) { console.error(e); err('Speichern fehlgeschlagen'); }
        });
        if (existing) {
            modal.querySelector('#tu-del').addEventListener('click', async () => {
                const ok = await Paddock.UI.ConfirmDialog.ask({
                    title: 'Turnier löschen?',
                    text:  `„${existing.name}" und alle zugehörigen Ergebnisse werden dauerhaft entfernt.`,
                    confirmLabel: 'Löschen', variant: 'danger'
                });
                if (!ok) return;
                await Paddock.Data.turnier_ergebnisse.removeForTurnier(existing.id);
                await Paddock.Data.turniere.remove(existing.id);
                Paddock.UI.Modal.close();
                selectedId = null;
                _toggleView(false);
                await _load();
                showToast('Turnier gelöscht');
            });
        }
    }

    // P-26: Klassen-Dropdown speist sich aus TURN_KLASSEN (neue Inselsport-
    // Klassen). Legacy-codes („gae_t1" etc.) bleiben über _resolveKlasseDef
    // weiterhin auflösbar, falls Altdaten geladen werden.
    function _klassenOptions(kat, currentCode) {
        const list = TURN_KLASSEN[kat];
        if (list) {
            let html = list.map(k =>
                `<option value="${k.code}"${k.code === currentCode ? ' selected' : ''}>${_escHtml(k.label)}</option>`).join('');
            // Legacy-Code vorhanden, der nicht in der neuen Liste auftaucht?
            // → Als „eingefrorenes" Option-Element vorbelegen, damit Edit
            //   bestehender Datensätze nicht ungewollt umfällt.
            if (currentCode && !list.some(k => k.code === currentCode)) {
                const def = _resolveKlasseDef(kat, currentCode);
                const lbl = def ? def.label : currentCode;
                html = `<option value="${currentCode}" selected>${lbl} (Legacy)</option>` + html;
            }
            return html;
        }
        const generic = TURN_KLASSEN_GENERIC[kat] || ['Klasse (frei)'];
        return generic.map(l =>
            `<option value="${l}"${l === currentCode ? ' selected' : ''}>${l}</option>`).join('');
    }

    function _resolveKlasseLabel(kat, code) {
        const def = _resolveKlasseDef(kat, code);
        if (def) return def.label;
        return code;
    }

    function _openErgebnisForm(turnier, existing) {
        const pferdOpts = ['<option value="">— Pferd wählen —</option>',
            ...pferdeCache
                .filter(p => p.status === 'aktiv')
                .map(p => `<option value="${p.id}"${existing?.pferd_id === p.id ? ' selected' : ''}>${_escHtml(p.name)} — ${_escHtml(p.rasse || '')}</option>`),
            // Auch externe (über manuellen Namen) erlauben.
            `<option value="__extern"${existing && !existing.pferd_id ? ' selected' : ''}>+ Externes Pferd…</option>`
        ].join('');

        // P-26: Klassen-Definition anhand der Turnier-Kategorie. hasZeit/
        // hasNote bestimmen, welche Felder im Modal angeboten werden.
        const initialCode = existing?.klasse_code || '';
        const initialDef  = _resolveKlasseDef(turnier.kategorie, initialCode)
                          || (TURN_KLASSEN[turnier.kategorie]?.[0])
                          || { hasNote: true, hasZeit: false };
        const isZeit  = !!initialDef.hasZeit;
        const isFizo  = turnier.kategorie === 'fizo';

        // Pass-Hinweis-Helper für JS-seitiges Umschalten beim Klassen-Wechsel.
        const allClassesJson = JSON.stringify(TURN_KLASSEN[turnier.kategorie] || []);
        const body = `
          <div class="pk-field">
            <label class="pk-field-label">Pferd</label>
            <select class="pk-field-input" id="te-pferd">${pferdOpts}</select>
          </div>
          <div class="pk-field" id="te-extern-wrap" style="display:${existing && !existing.pferd_id ? 'block' : 'none'};">
            <label class="pk-field-label" for="te-extern-name">Externes Pferd (Name)</label>
            <input class="pk-field-input" id="te-extern-name" type="text"
                   value="${_escHtml(existing && !existing.pferd_id ? (existing.pferd_name || '') : '')}"
                   placeholder="Name des Pferdes">
          </div>
          ${Paddock.UI.FormField({ id: 'te-reiter', label: 'Reiter', value: existing?.reiter || '' })}
          <div class="pk-field">
            <label class="pk-field-label" for="te-klasse">Klasse / Prüfung</label>
            <select class="pk-field-input" id="te-klasse" data-defs='${allClassesJson.replace(/'/g, '&apos;')}'>${_klassenOptions(turnier.kategorie, initialCode)}</select>
            ${isFizo ? '<div class="pk-field-help">FIZO-Hauptnote: Exterieur ×0,4 + Reit-Eigenschaften ×0,6 (manuelle Endnote unten).</div>' : ''}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            ${Paddock.UI.FormField({ id: 'te-platz', label: 'Platzierung', type: 'number', value: existing?.platzierung != null ? existing.platzierung : '' })}
            <div></div>
          </div>

          <!-- P-26: Note-Block (Vor/Final + Endnote, 0,0–10,0 in 0,5er-Schritten) -->
          <div id="te-note-block" style="display:${isZeit ? 'none' : 'block'};">
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
              ${Paddock.UI.FormField({ id: 'te-vor',   label: 'Vorentscheidung', type: 'number',
                                        value: existing?.vor_note   != null ? existing.vor_note   : '' })}
              ${Paddock.UI.FormField({ id: 'te-final', label: 'Finale',          type: 'number',
                                        value: existing?.final_note != null ? existing.final_note : '' })}
              ${Paddock.UI.FormField({ id: 'te-note',  label: 'Endnote',         type: 'number',
                                        value: existing?.note       != null ? existing.note       : '' })}
            </div>
            <div class="pk-field-help">Skala 0,0–10,0 in 0,5er-Schritten. Endnote überschreibt Vor/Final wenn manuell gesetzt.</div>
          </div>

          <!-- P-26: Zeit-Block für Pass-/Speedpass-Disziplinen -->
          <div id="te-zeit-block" style="display:${isZeit ? 'block' : 'none'};">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              ${Paddock.UI.FormField({ id: 'te-zeit', label: 'Zeit (Sekunden)', type: 'number',
                                        value: existing?.zeit_sek != null ? existing.zeit_sek : '' })}
              <div class="pk-field">
                <label class="pk-field-label">Geschwindigkeit</label>
                <input class="pk-field-input" id="te-speed" type="text" readonly value="—">
              </div>
            </div>
            <div class="pk-field-help" id="te-zeit-help">Geschwindigkeit wird automatisch aus Distanz/Zeit berechnet.</div>
          </div>

          ${Paddock.UI.FormField({ id: 'te-datum', label: 'Datum', type: 'date', value: existing?.datum || turnier.datum || '' })}
          <div class="pk-field">
            <label class="pk-field-label" for="te-notiz">Notiz</label>
            <textarea class="pk-field-input" id="te-notiz" rows="2">${_escHtml(existing?.notiz || '')}</textarea>
          </div>
          <div class="pk-field-err" id="te-err" style="display:none;"></div>`;

        const modal = Paddock.UI.Modal.open({
            title: existing ? 'Ergebnis bearbeiten' : 'Ergebnis erfassen',
            body,
            footer: `<button class="btn btn-ghost" onclick="Paddock.UI.Modal.close()">Abbrechen</button>
                     <button class="btn btn-primary" id="te-save">Speichern</button>`,
            width: 520
        });

        const pferdSel = modal.querySelector('#te-pferd');
        const externWrap = modal.querySelector('#te-extern-wrap');
        pferdSel.addEventListener('change', () => {
            externWrap.style.display = pferdSel.value === '__extern' ? 'block' : 'none';
        });

        // P-26: 0,5er-Step auf allen Note-Feldern.
        ['te-vor', 'te-final', 'te-note'].forEach(id => {
            const inp = modal.querySelector('#' + id);
            if (inp) { inp.step = '0.5'; inp.min = '0'; inp.max = '10'; }
        });
        const klasseSel  = modal.querySelector('#te-klasse');
        const noteBlock  = modal.querySelector('#te-note-block');
        const zeitBlock  = modal.querySelector('#te-zeit-block');
        const zeitInp    = modal.querySelector('#te-zeit');
        const speedInp   = modal.querySelector('#te-speed');
        const zeitHelp   = modal.querySelector('#te-zeit-help');

        function _recalcSpeed() {
            const code = klasseSel.value;
            const def  = _resolveKlasseDef(turnier.kategorie, code);
            const dist = def?.distanz;
            const sek  = parseFloat(zeitInp?.value);
            if (def?.hasZeit && dist && sek > 0) {
                speedInp.value = _fmtSpeed(_geschwindigkeit(dist, sek));
                zeitHelp.textContent = `Distanz ${dist} m · automatische Geschwindigkeit aus Distanz/Zeit.`;
            } else {
                if (speedInp) speedInp.value = '—';
                if (zeitHelp && def?.hasZeit && dist) zeitHelp.textContent = `Distanz ${dist} m · Zeit eingeben für Geschwindigkeit.`;
            }
        }
        klasseSel?.addEventListener('change', () => {
            const def = _resolveKlasseDef(turnier.kategorie, klasseSel.value)
                     || { hasNote: true, hasZeit: false };
            if (noteBlock) noteBlock.style.display = def.hasZeit ? 'none' : 'block';
            if (zeitBlock) zeitBlock.style.display = def.hasZeit ? 'block' : 'none';
            _recalcSpeed();
        });
        zeitInp?.addEventListener('input', _recalcSpeed);
        _recalcSpeed();

        modal.querySelector('#te-save').addEventListener('click', async () => {
            const errEl = modal.querySelector('#te-err');
            const err = (m) => { errEl.textContent = m; errEl.style.display = 'block'; };
            const pId = pferdSel.value;
            let pferdId = null, pferdName = '';
            if (pId === '__extern') {
                pferdName = modal.querySelector('#te-extern-name').value.trim();
                if (!pferdName) { err('Name des externen Pferdes angeben'); return; }
            } else if (pId) {
                const p = pferdeCache.find(x => x.id === pId);
                pferdId = pId; pferdName = p?.name || '';
            } else {
                err('Pferd wählen'); return;
            }
            const klasseCode = klasseSel.value;
            const klasse     = _resolveKlasseLabel(turnier.kategorie, klasseCode);
            const def        = _resolveKlasseDef(turnier.kategorie, klasseCode) || {};
            const platzRaw   = modal.querySelector('#te-platz').value;

            // Felder kontextabhängig einlesen + validieren
            const num = id => {
                const v = modal.querySelector('#' + id)?.value;
                return (v == null || v === '') ? null : Number(v);
            };
            const vor    = num('te-vor');
            const finale = num('te-final');
            const note   = num('te-note');
            const zeit   = num('te-zeit');
            for (const [lbl, v] of [['Vorentscheidung', vor], ['Finale', finale], ['Endnote', note]]) {
                if (v != null && (v < 0 || v > 10)) { err(`${lbl} muss zwischen 0 und 10 liegen`); return; }
            }
            if (def.hasZeit && zeit != null && zeit <= 0) { err('Zeit muss > 0 sein'); return; }

            const data = {
                turnier_id:  turnier.id,
                pferd_id:    pferdId,
                pferd_name:  pferdName,
                reiter:      modal.querySelector('#te-reiter').value.trim(),
                klasse,
                klasse_code: klasseCode,
                platzierung: platzRaw === '' ? null : Number(platzRaw),
                // Note-Felder (alle optional; legacy `note` als Endnote
                // bleibt für Backward-Compat erhalten).
                vor_note:    vor,
                final_note:  finale,
                note:        note != null ? note
                           : (finale != null ? finale
                           : (vor != null ? vor : null)),
                // Pass/Speedpass
                zeit_sek:    def.hasZeit ? zeit : null,
                distanz_m:   def.hasZeit ? (def.distanz || null) : null,
                datum:       modal.querySelector('#te-datum').value || turnier.datum || '',
                notiz:       modal.querySelector('#te-notiz').value.trim()
            };
            try {
                if (existing) {
                    await Paddock.Data.turnier_ergebnisse.update(existing.id, data);
                    showToast('Ergebnis gespeichert');
                } else {
                    await Paddock.Data.turnier_ergebnisse.create(data);
                    showToast('Ergebnis erfasst');
                }
                Paddock.UI.Modal.close();
                await _loadErg();
                // Pferdeprofil-Tab live aktualisieren, falls offen.
                if (Paddock.Pferde?.refreshTurniere) Paddock.Pferde.refreshTurniere();
            } catch(e) { console.error(e); err('Speichern fehlgeschlagen'); }
        });
    }

    async function _loadErg() {
        if (!selectedId) return;
        ergCache = await Paddock.Data.turnier_ergebnisse.listForTurnier(selectedId);
        _renderErgebnisse();
    }

    return {
        mount() { selectedId = null; _toggleView(false); _load(); },
        refresh() { _load(); },

        setFilter(key, value) {
            filter[key] = value;
            _renderList();
        },

        async openDetail(id) {
            selectedId = id;
            const t = cache.find(x => x.id === id) || await Paddock.Data.turniere.byId(id);
            if (!t) { showToast('Turnier nicht gefunden'); return; }
            _toggleView(true);
            _renderHero(t);
            await _loadErg();
        },

        backToList() { selectedId = null; _toggleView(false); _renderList(); },

        openCreate() {
            // P-12: Turnier-Aktionen liegen im Bereich „zucht" (Sport-Modul).
            if (!Paddock.Guards.darfSchreiben('zucht')) return;
            _openTurnierForm(null);
        },
        openEdit() {
            if (!Paddock.Guards.darfSchreiben('zucht')) return;
            const t = cache.find(x => x.id === selectedId);
            if (t) _openTurnierForm(t);
        },

        async openErgebnis(ergId) {
            if (!Paddock.Guards.darfSchreiben('zucht')) return;
            const t = cache.find(x => x.id === selectedId);
            if (!t) { showToast('Kein Turnier ausgewählt'); return; }
            // Pferde-Cache bei Bedarf laden (z. B. wenn man direkt aus dem
            // Pferd-Tab kommt).
            if (!pferdeCache.length) {
                try { pferdeCache = await Paddock.Data.pferde.list(); } catch (e) { Paddock.Fehler?.melden?.('lesen:Turniere.openErgebnis', e); }
            }
            const existing = ergId
                ? (ergCache.find(e => e.id === ergId) || await Paddock.Data.turnier_ergebnisse.byId(ergId))
                : null;
            _openErgebnisForm(t, existing);
        },

        async removeErgebnis(ergId) {
            if (!Paddock.Guards.darfSchreiben('zucht')) return;
            const ok = await Paddock.UI.ConfirmDialog.ask({
                title: 'Ergebnis löschen?',
                text:  'Das Turnier-Ergebnis wird dauerhaft entfernt.',
                confirmLabel: 'Löschen', variant: 'danger'
            });
            if (!ok) return;
            await Paddock.Data.turnier_ergebnisse.remove(ergId);
            await _loadErg();
            if (Paddock.Pferde?.refreshTurniere) Paddock.Pferde.refreshTurniere();
            showToast('Ergebnis gelöscht');
        },

        // Render der Pferd-Tab-Historie (wird von Paddock.Pferde aufgerufen).
        async renderPferdTab(pferdId, panel) {
            panel.innerHTML = `<div class="pk-skeleton" style="padding:8px;">
              <div class="pk-skeleton-line"></div><div class="pk-skeleton-line"></div></div>`;
            const items = await Paddock.Data.turnier_ergebnisse.listForPferd(pferdId);
            // Lade Turnier-Namen für Anzeige.
            const turn = await Paddock.Data.turniere.list();
            const turnMap = {}; turn.forEach(t => { turnMap[t.id] = t; });

            if (!items.length) {
                panel.innerHTML = `<div class="pk-fizo-empty">
                  <svg class="ico" width="32" height="32"><use href="#ico-medal"/></svg>
                  <div class="pk-empty-title">Noch keine Turnier-Ergebnisse</div>
                  <div class="pk-empty-text">Erfasse Ergebnisse im Turniere-Bereich.</div>
                  <button class="btn btn-primary btn-sm" onclick="navigate('turniere')">Zum Turnier-Bereich</button>
                </div>`;
                return;
            }
            // Kennzahlen
            const noten = items.map(e => Number(e.note)).filter(n => !isNaN(n));
            const beste = noten.length ? Math.max(...noten) : null;
            const platz = items.map(e => Number(e.platzierung)).filter(p => !isNaN(p));
            const bestPlatz = platz.length ? Math.min(...platz) : null;
            const head = `
              <div class="pk-fizo-head">
                <div class="pk-fizo-summary">
                  <div class="pk-fizo-summary-val ${beste != null ? _noteClass(beste) : ''}">${beste != null ? _fmtNote(beste) : '—'}</div>
                  <div class="pk-fizo-summary-label">Beste Note · ${items.length} Start${items.length === 1 ? '' : 's'}${bestPlatz != null ? ' · Beste Platzierung: ' + bestPlatz + '.' : ''}</div>
                </div>
                <button class="btn btn-primary btn-sm" onclick="navigate('turniere')">
                  <svg class="ico" width="12" height="12"><use href="#ico-link"/></svg> Turniere öffnen
                </button>
              </div>`;
            const rows = items.map(e => {
                const t = turnMap[e.turnier_id];
                return `<div class="pk-fizo-row ${_noteClass(Number(e.note))}">
                    <div class="pk-fizo-row-date">${_fmtDate(e.datum)}</div>
                    <div class="pk-fizo-row-meta">
                      <div class="pk-fizo-row-loc">${_escHtml(t?.name || 'Turnier')}${t?.ort ? ' · ' + _escHtml(t.ort) : ''}</div>
                      <div class="pk-fizo-row-sub">${_escHtml(e.klasse || '')}${e.reiter ? ' · Reiter: ' + _escHtml(e.reiter) : ''}${e.platzierung != null ? ' · Platz ' + e.platzierung : ''}</div>
                    </div>
                    <div class="pk-fizo-row-val ${_noteClass(Number(e.note))}">${e.note != null ? _fmtNote(e.note) : '—'}</div>
                  </div>`;
            }).join('');
            panel.innerHTML = `${head}<div class="pk-fizo-list">${rows}</div>`;
        }
    };
})();
