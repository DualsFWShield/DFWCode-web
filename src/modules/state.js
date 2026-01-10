export const state = {
    mode: 'qr',
    qrType: 'url',
    qrEngine: null,
    debounceTimer: null,
    images: { logo: null, bg: null, icon: null, iconCache: null },
    design: { dot: 'square', cornerSquare: 'square', cornerDot: 'square' },
};
