import { state } from './state.js';

export const BulkSystem = {
    isProcessing: false,

    init() {
        // Any init logic
    },

    async generateBatch(lines) {
        if (this.isProcessing) return;

        // Use a dedicated instance for bulk generation to avoid UI conflicts
        const bulkEngine = new QRCodeStyling({
            width: 1000, height: 1000, type: "svg",
            imageOptions: { crossOrigin: "anonymous", margin: 10 },
            dotsOptions: { color: document.getElementById('colDots')?.value || "#000000", type: state.design.dot || "square" },
            backgroundOptions: { color: document.getElementById('colBg')?.value || "#ffffff" },
            cornersSquareOptions: { color: document.getElementById('colCorner')?.value || "#000000", type: state.design.cornerSquare || "square" },
            cornersDotOptions: { type: state.design.cornerDot || "square" }
        });

        // Apply global or specific colors if needed (simplified for now to match current UI state)
        // Ideally, we'd read all current state.design props here.
        bulkEngine.update({
            dotsOptions: { color: document.getElementById('colDots').value },
            backgroundOptions: { color: document.getElementById('colBg').value },
            cornersSquareOptions: { color: document.getElementById('colCorner').value }
        });

        const zip = new JSZip();
        const folder = zip.folder("dfw-codes");

        this.isProcessing = true;
        const btn = document.getElementById('btn-bulk-gen');
        const originalText = btn.innerText;
        btn.innerText = "Initializing...";
        btn.disabled = true;

        // Visual feedback container
        const statusArea = document.querySelector('#bulk-panel .controls-area');
        let progBar = document.getElementById('bulk-progress');
        if (!progBar) {
            progBar = document.createElement('div');
            progBar.id = 'bulk-progress';
            progBar.style.width = '0%';
            progBar.style.height = '4px';
            progBar.style.background = 'var(--primary)';
            progBar.style.marginTop = '10px';
            progBar.style.transition = 'width 0.1s';
            statusArea.appendChild(progBar);
        }

        try {
            const total = lines.length;
            for (let i = 0; i < total; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                // Update text
                btn.innerText = `Generating ${i + 1}/${total}`;
                progBar.style.width = `${((i + 1) / total) * 100}%`;

                // Update engine data
                bulkEngine.update({ data: line });

                // Wait for the internal promise of the library if it had one, 
                // but getRawData is usually async or we can await it.
                // Since getRawData returns a Blob directly in modern versions, we await it.
                const blob = await bulkEngine.getRawData('png');

                if (blob) {
                    folder.file(`qr-${i + 1}-${line.replace(/[^a-z0-9]/gi, '_').substring(0, 20)}.png`, blob);
                }
            }

            btn.innerText = "Zipping...";
            const content = await zip.generateAsync({ type: "blob" });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(content);
            a.download = "dfw-codes-bulk.zip";
            a.click();

            // Cleanup
            URL.revokeObjectURL(a.href);

        } catch (e) {
            console.error("Bulk Generation Error:", e);
            alert("Error during bulk generation. See console.");
        } finally {
            this.isProcessing = false;
            btn.innerText = originalText;
            btn.disabled = false;
            if (progBar) progBar.remove();
        }
    }
};
