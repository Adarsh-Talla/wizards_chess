/* global THREE */
/**
 * Procedural PBR canvas textures and bump maps for marble, obsidian, and board labels.
 */

/***********************************************************************
 * 2. HIGH-RESOLUTION PROCEDURAL PBR TEXTURES & BUMP MAPS
 ***********************************************************************/
export function createCarraraMarbleMaps() {
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = 512;
    colorCanvas.height = bumpCanvas.height = 512;
    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    // Base warm Carrara ivory stone
    cCtx.fillStyle = '#f3efe6';
    cCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 512, 512);

    // Subtle mineral clouds
    for (let i = 0; i < 120; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = 20 + Math.random() * 80;
        const grad = cCtx.createRadialGradient(x, y, 2, x, y, r);
        grad.addColorStop(0, 'rgba(205, 198, 184, 0.16)');
        grad.addColorStop(1, 'rgba(243, 239, 230, 0)');
        cCtx.fillStyle = grad;
        cCtx.fillRect(0, 0, 512, 512);
    }

    // Realistic jagged mineral & gold veins
    for (let v = 0; v < 38; v++) {
        let x = Math.random() * 512;
        let y = Math.random() * 512;
        const isGoldVein = v % 5 === 0;
        cCtx.beginPath();
        bCtx.beginPath();
        cCtx.moveTo(x, y);
        bCtx.moveTo(x, y);

        for (let step = 0; step < 18; step++) {
            x += (Math.random() - 0.45) * 42;
            y += (Math.random() - 0.45) * 42;
            cCtx.lineTo(x, y);
            bCtx.lineTo(x, y);
        }

        cCtx.strokeStyle = isGoldVein ? 'rgba(196, 154, 69, 0.42)' : 'rgba(130, 128, 138, 0.28)';
        cCtx.lineWidth = isGoldVein ? 1.6 : (0.7 + Math.random() * 2.0);
        cCtx.stroke();

        bCtx.strokeStyle = isGoldVein ? '#a8a8a8' : '#585858';
        bCtx.lineWidth = 1.8;
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
}

export function createVolcanicObsidianMaps() {
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = 512;
    colorCanvas.height = bumpCanvas.height = 512;
    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#12131a';
    cCtx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, 512, 512);

    // Fractured basalt striations & crimson/bronze veins
    for (let i = 0; i < 55; i++) {
        let x = Math.random() * 512;
        let y = Math.random() * 512;
        const isEmber = i % 6 === 0;
        cCtx.beginPath();
        bCtx.beginPath();
        cCtx.moveTo(x, y);
        bCtx.moveTo(x, y);
        for (let s = 0; s < 14; s++) {
            x += (Math.random() - 0.5) * 48;
            y += (Math.random() - 0.5) * 48;
            cCtx.lineTo(x, y);
            bCtx.lineTo(x, y);
        }
        cCtx.strokeStyle = isEmber ? 'rgba(215, 58, 73, 0.35)' : 'rgba(55, 62, 82, 0.38)';
        cCtx.lineWidth = 0.8 + Math.random() * 2.2;
        cCtx.stroke();

        bCtx.strokeStyle = isEmber ? '#3a3a3a' : '#a0a0a0';
        bCtx.lineWidth = 2.0;
        bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
}

export function createCoordTexture(label) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 64, 64);
    ctx.font = 'bold 38px "Cinzel", serif';
    ctx.fillStyle = '#d4af37';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 32, 34);
    return new THREE.CanvasTexture(canvas);
}
