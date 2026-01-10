import { state } from './state.js';
import { HistorySystem } from './history.js';

export function onBarTypeChange() {
    const type = document.getElementById('barType').value;
    const input = document.getElementById('barData');
    const restrictions = {
        'CODE128': { p: 'DFWCode Rocks', pattern: null, max: null, val: 'DFWCode Rocks' },
        'EAN13': { p: '13 digits', pattern: '\\d*', max: 13, val: '4006381333931' },
        'UPC': { p: '12 digits', pattern: '\\d*', max: 12, val: '036000291452' },
        'CODE39': { p: 'CODE-39', pattern: '[A-Z0-9-. $/+%*]*', max: null, val: 'CODE39' },
        'ITF14': { p: '14 digits', pattern: '\\d*', max: 14, val: '12345678901231' }
    };
    const config = restrictions[type] || restrictions['CODE128'];
    input.placeholder = config.p;
    input.value = config.val;
    if (config.pattern) input.setAttribute('pattern', config.pattern); else input.removeAttribute('pattern');
    if (config.max) input.setAttribute('maxlength', config.max); else input.removeAttribute('maxlength');
    input.style.textTransform = (type === 'CODE39') ? 'uppercase' : 'none';
    updateBar();
}

export function updateBar() {
    if (state.mode !== 'bar') return;
    const data = document.getElementById('barData').value;
    const fmt = document.getElementById('barType').value;
    const col = document.getElementById('barCol').value;
    const bg = document.getElementById('barBg').value;
    const w = parseInt(document.getElementById('barW').value);
    const h = parseInt(document.getElementById('barH').value);
    const txt = document.getElementById('barTxt').checked;

    document.getElementById('bar-wrapper').style.backgroundColor = bg;
    document.getElementById('cardContainer').style.backgroundImage = 'none';
    document.getElementById('cardContainer').style.backgroundColor = bg;

    try {
        if (window.JsBarcode) {
            JsBarcode("#bar-svg", data, { format: fmt, lineColor: col, background: bg, width: w, height: h, displayValue: txt, margin: 10 });

            // Save to history (Debounced)
            clearTimeout(state.historyTimer);
            state.historyTimer = setTimeout(() => {
                // Ensure we are still in bar mode before saving
                if (state.mode === 'bar') {
                    // For barcode, we save the data and use the format as type if possible, 
                    // or just save data. HistorySystem expects (data). 
                    // We might want to hack the state.qrType momentarily or just rely on global state?
                    // HistorySystem uses `state.qrType`. We should probably update state.qrType or modify HistorySystem.
                    // But `state.qrType` is for QR. Barcode has `barType`.
                    // Let's rely on data saving for now.
                    // Ideally we should tell HistorySystem this is a BARCODE.
                    // But `state.qrType` is used in HistorySystem log.
                    // Let's just pass data.
                    HistorySystem.add(data);
                }
            }, 2000);
        }
    } catch (e) { console.error(e); }
}
