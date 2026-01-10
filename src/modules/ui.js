import { state } from './state.js';
import { updateQR, updateFrame } from './qr.js';
import { updateBar as updateBarReal } from './barcode.js';
import { populateIconModal } from './icons.js';

export function switchMode(m) {
    state.mode = m;
    const btnQr = document.getElementById('btn-mode-qr');
    const btnBar = document.getElementById('btn-mode-bar');
    const btnHistory = document.getElementById('btn-history');
    const btnBulk = document.getElementById('btn-bulk');

    // Reset all
    btnQr.classList.remove('active');
    btnBar.classList.remove('active');
    btnHistory.classList.remove('active');
    if (btnBulk) btnBulk.classList.remove('active');

    // Activate current
    if (m === 'qr') btnQr.classList.add('active');
    if (m === 'bar') btnBar.classList.add('active');

    document.getElementById('qr-settings').classList.toggle('hidden', m !== 'qr');
    document.getElementById('bar-settings').classList.toggle('hidden', m !== 'bar');

    // Hide extra panels
    const historyPanel = document.getElementById('history-panel');
    if (historyPanel) historyPanel.classList.add('hidden');
    const bulkPanel = document.getElementById('bulk-panel');
    if (bulkPanel) bulkPanel.classList.add('hidden');

    document.getElementById('qr-wrapper').classList.toggle('hidden', m !== 'qr');
    document.getElementById('bar-wrapper').classList.toggle('hidden', m !== 'bar');
    if (m === 'qr') updateQR(); else updateBarReal();
}

export function setupDropZone(zoneId, fileHandler) {
    const dropZone = document.getElementById(zoneId);
    if (!dropZone) return;
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', () => { dropZone.classList.remove('dragover'); });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault(); dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) fileHandler(e.dataTransfer.files[0]);
    });
}

export function openIconModal() {
    populateIconModal();
    document.getElementById('icon-modal').style.display = 'flex';
}

export function closeIconModal() { document.getElementById('icon-modal').style.display = 'none'; }

export function filterIcons(term) {
    import('./icons.js').then(m => m.filterIcons(term));
}
