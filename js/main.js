/* global THREE, Chess, Peer */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

import { soundFX } from './sound.js';
import {
    createCarraraMarbleMaps,
    createVolcanicObsidianMaps,
    createCoordTexture,
} from './textures.js';
import { createRealisticSculptedPiece } from './pieces.js';
import { chooseBestMove, evaluateBoard } from './ai.js';

/***********************************************************************
 * 3. THREE.JS SCENE, GOTHIC CATHEDRAL & PBR MATERIALS
 ***********************************************************************/
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080d);
scene.fog = new THREE.FogExp2(0x07080d, 0.015);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 150);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
container.appendChild(renderer.domElement);

const marbleMaps = createCarraraMarbleMaps();
const obsidianMaps = createVolcanicObsidianMaps();

// Realistic Sculpted Stone, Metal, Ivory & Relic Materials
const whiteMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    map: marbleMaps.map,
    bumpMap: marbleMaps.bumpMap,
    bumpScale: 0.018,
    roughness: 0.28,
    metalness: 0.06
});

const blackObsidianMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c26,
    map: obsidianMaps.map,
    bumpMap: obsidianMaps.bumpMap,
    bumpScale: 0.024,
    roughness: 0.22,
    metalness: 0.42
});

const antiqueGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    bumpMap: marbleMaps.bumpMap,
    bumpScale: 0.01,
    roughness: 0.24,
    metalness: 0.88
});

const crimsonBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9e2a2b,
    bumpMap: obsidianMaps.bumpMap,
    bumpScale: 0.012,
    roughness: 0.26,
    metalness: 0.82,
    emissive: 0x3b0910,
    emissiveIntensity: 0.25
});

const forgedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    bumpMap: marbleMaps.bumpMap,
    bumpScale: 0.008,
    roughness: 0.18,
    metalness: 0.92
});

const darkDamascusMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    bumpMap: obsidianMaps.bumpMap,
    bumpScale: 0.01,
    roughness: 0.20,
    metalness: 0.90
});

const ivoryTuskMat = new THREE.MeshStandardMaterial({
    color: 0xfefae0,
    roughness: 0.20,
    metalness: 0.05
});

const darkHornMat = new THREE.MeshStandardMaterial({
    color: 0x2b1d1e,
    roughness: 0.25,
    metalness: 0.35
});

const whiteRelicMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 1.4,
    roughness: 0.1
});

const blackRelicMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 1.6,
    roughness: 0.1
});

const pieceMaterials = {
    whiteMarbleMat,
    blackObsidianMat,
    antiqueGoldMat,
    crimsonBronzeMat,
    forgedSteelMat,
    darkDamascusMat,
    ivoryTuskMat,
    darkHornMat,
    whiteRelicMat,
    blackRelicMat,
};

// Cathedral Lighting Rig
const ambientLight = new THREE.AmbientLight(0x64748b, 0.95);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x1e1b18, 0.65);
scene.add(hemiLight);

const moonLight = new THREE.DirectionalLight(0xbad7ff, 1.55);
moonLight.position.set(-11, 22, -13);
moonLight.castShadow = true;
moonLight.shadow.mapSize.width = 2048;
moonLight.shadow.mapSize.height = 2048;
const d = 9.5;
moonLight.shadow.camera.left = -d;
moonLight.shadow.camera.right = d;
moonLight.shadow.camera.top = d;
moonLight.shadow.camera.bottom = -d;
moonLight.shadow.bias = -0.0005;
scene.add(moonLight);

// Warm Sculptural Rim Light from Opposite Side
const rimLight = new THREE.DirectionalLight(0xfde68a, 0.72);
rimLight.position.set(14, 12, 14);
scene.add(rimLight);

const torchLights = [];
const torchFlames = [];
const torchPositions = [
    [-8.5, 4.5, -8.5],
    [8.5, 4.5, -8.5],
    [-8.5, 4.5, 8.5],
    [8.5, 4.5, 8.5]
];

function buildGothicCathedral() {
    const cathedralGroup = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x14161f,
        bumpMap: obsidianMaps.bumpMap,
        bumpScale: 0.03,
        roughness: 0.85,
        metalness: 0.12
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
        color: 0x0c0e14,
        roughness: 0.9,
        metalness: 0.1
    });

    const floorMesh = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 1, 32), darkStoneMat);
    floorMesh.position.y = -1.6;
    floorMesh.receiveShadow = true;
    cathedralGroup.add(floorMesh);

    const dais1 = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.5, 12.8), stoneMat);
    dais1.position.y = -0.85;
    dais1.receiveShadow = true;
    cathedralGroup.add(dais1);

    const dais2 = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.5, 10.8), stoneMat);
    dais2.position.y = -0.45;
    dais2.receiveShadow = true;
    cathedralGroup.add(dais2);

    const pillarPositions = [];
    for (let z = -22; z <= 22; z += 11) pillarPositions.push([-13, z], [13, z]);
    for (let x = -11; x <= 11; x += 22) pillarPositions.push([x, -24], [x, 24]);

    pillarPositions.forEach(([px, pz]) => {
        const colGroup = new THREE.Group();
        colGroup.position.set(px, -1, pz);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 2.2), stoneMat);
        plinth.position.y = 0.6;
        colGroup.add(plinth);

        const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 18, 16), stoneMat);
        mainShaft.position.y = 9.6;
        colGroup.add(mainShaft);

        // Clustered Gothic colonnettes
        for (let a = 0; a < 4; a++) {
            const ang = (a * Math.PI) / 2;
            const subShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 18, 10), stoneMat);
            subShaft.position.set(Math.cos(ang) * 0.72, 9.6, Math.sin(ang) * 0.72);
            colGroup.add(subShaft);
        }

        const capital = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.85, 1.2, 8), stoneMat);
        capital.position.y = 18.8;
        colGroup.add(capital);
        cathedralGroup.add(colGroup);
    });

    // Stained Glass Rose Window & Volumetric God-Ray Cone
    const roseGroup = new THREE.Group();
    roseGroup.position.set(0, 13, -27);
    roseGroup.add(new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.55, 12, 48), stoneMat));
    const glassMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    roseGroup.add(new THREE.Mesh(new THREE.CircleGeometry(6.3, 32), glassMat));
    cathedralGroup.add(roseGroup);

    // Subtle Cathedral God-Ray Shaft
    const rayGeo = new THREE.ConeGeometry(7.5, 28, 24, 1, true);
    const rayMat = new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const godRay = new THREE.Mesh(rayGeo, rayMat);
    godRay.position.set(0, 6.5, -13);
    godRay.rotation.x = Math.PI / 3.2;
    cathedralGroup.add(godRay);

    // 4 Corner Sanctuary Braziers
    torchPositions.forEach(([tx, ty, tz]) => {
        const brazier = new THREE.Group();
        brazier.position.set(tx, -1, tz);
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.48, 4.8, 12), stoneMat);
        stand.position.y = 2.4;
        brazier.add(stand);

        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.25, 0.6, 12), antiqueGoldMat);
        bowl.position.y = 4.9;
        brazier.add(bowl);

        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 10), new THREE.MeshBasicMaterial({ color: 0xffaa33 }));
        flame.position.y = 5.5;
        brazier.add(flame);
        torchFlames.push(flame);

        const pLight = new THREE.PointLight(0xff8c24, 1.35, 22, 1.8);
        pLight.position.set(tx, ty, tz);
        scene.add(pLight);
        torchLights.push(pLight);

        cathedralGroup.add(brazier);
    });

    scene.add(cathedralGroup);
}

buildGothicCathedral();

// Floating Cathedral Dust Motes
const dustCount = 180;
const dustGeo = new THREE.BufferGeometry();
const dustPositions = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 24;
    dustPositions[i * 3 + 1] = Math.random() * 12;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 24;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
const dustParticles = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xfde68a, size: 0.075, transparent: true, opacity: 0.42 })
);
scene.add(dustParticles);

/***********************************************************************
 * 4. CHESSBOARD WITH CRISP 3D GRID LINES, BOXES & A-H / 1-8 LABELS
 ***********************************************************************/
const boardGroup = new THREE.Group();
scene.add(boardGroup);

const squareMeshes = {};
const highlightMeshes = [];
const lastMoveMeshes = [];
const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function squareToWorld(sq) {
    const f = files.indexOf(sq[0]);
    const r = parseInt(sq[1], 10) - 1;
    return new THREE.Vector3(f - 3.5, 0, 3.5 - r);
}

function createSquareBoxFrame(colorHex, size = 0.95, thickness = 0.055, height = 0.032) {
    const frameGroup = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92 });
    const half = size / 2;

    const nBar = new THREE.Mesh(new THREE.BoxGeometry(size, height, thickness), mat);
    nBar.position.set(0, height / 2, -half + thickness / 2);
    const sBar = new THREE.Mesh(new THREE.BoxGeometry(size, height, thickness), mat);
    sBar.position.set(0, height / 2, half - thickness / 2);
    const eBar = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, size), mat);
    eBar.position.set(half - thickness / 2, height / 2, 0);
    const wBar = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, size), mat);
    wBar.position.set(-half + thickness / 2, height / 2, 0);

    frameGroup.add(nBar, sBar, eBar, wBar);
    return frameGroup;
}

function buildChessboardWithGridBoxes() {
    const frameMat = new THREE.MeshStandardMaterial({
        color: 0x13151e,
        bumpMap: obsidianMaps.bumpMap,
        bumpScale: 0.015,
        roughness: 0.35,
        metalness: 0.65
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.44, 9.5), frameMat);
    frame.position.y = -0.23;
    frame.receiveShadow = true;
    boardGroup.add(frame);

    const gridBed = new THREE.Mesh(new THREE.BoxGeometry(8.16, 0.38, 8.16), antiqueGoldMat);
    gridBed.position.y = -0.19;
    boardGroup.add(gridBed);

    // Crisp Brushed Brass/Gold 3D Grid Line Bars separating every row and column
    for (let i = -4; i <= 4; i++) {
        const vLine = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, 8.08), antiqueGoldMat);
        vLine.position.set(i, 0.005, 0);
        boardGroup.add(vLine);

        const hLine = new THREE.Mesh(new THREE.BoxGeometry(8.08, 0.028, 0.042), antiqueGoldMat);
        hLine.position.set(0, 0.005, i);
        boardGroup.add(hLine);
    }

    const lightSqMat = new THREE.MeshStandardMaterial({
        color: 0xeae5dc,
        map: marbleMaps.map,
        bumpMap: marbleMaps.bumpMap,
        bumpScale: 0.01,
        roughness: 0.25,
        metalness: 0.06
    });
    const darkSqMat = new THREE.MeshStandardMaterial({
        color: 0x1b1e2b,
        map: obsidianMaps.map,
        bumpMap: obsidianMaps.bumpMap,
        bumpScale: 0.012,
        roughness: 0.22,
        metalness: 0.38
    });

    const sqGeo = new THREE.BoxGeometry(0.93, 0.16, 0.93);

    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            const isLight = (r + f) % 2 === 1;
            const sqName = files[f] + (r + 1);
            const mesh = new THREE.Mesh(sqGeo, isLight ? lightSqMat : darkSqMat);
            mesh.position.set(f - 3.5, -0.075, 3.5 - r);
            mesh.receiveShadow = true;
            mesh.userData = { square: sqName, isLight };
            boardGroup.add(mesh);
            squareMeshes[sqName] = mesh;
        }
    }

    const planeGeo = new THREE.PlaneGeometry(0.42, 0.42);
    for (let i = 0; i < 8; i++) {
        const fileChar = files[i].toUpperCase();
        const rankChar = String(i + 1);

        const fMat = new THREE.MeshBasicMaterial({ map: createCoordTexture(fileChar), transparent: true });
        const rMat = new THREE.MeshBasicMaterial({ map: createCoordTexture(rankChar), transparent: true });

        const botLabel = new THREE.Mesh(planeGeo, fMat);
        botLabel.rotation.x = -Math.PI / 2;
        botLabel.position.set(i - 3.5, 0.01, 4.38);
        boardGroup.add(botLabel);

        const topLabel = new THREE.Mesh(planeGeo, fMat);
        topLabel.rotation.x = -Math.PI / 2;
        topLabel.rotation.z = Math.PI;
        topLabel.position.set(i - 3.5, 0.01, -4.38);
        boardGroup.add(topLabel);

        const leftLabel = new THREE.Mesh(planeGeo, rMat);
        leftLabel.rotation.x = -Math.PI / 2;
        leftLabel.position.set(-4.38, 0.01, 3.5 - i);
        boardGroup.add(leftLabel);

        const rightLabel = new THREE.Mesh(planeGeo, rMat);
        rightLabel.rotation.x = -Math.PI / 2;
        rightLabel.position.set(4.38, 0.01, 3.5 - i);
        boardGroup.add(rightLabel);
    }
}

buildChessboardWithGridBoxes();


/***********************************************************************
 * 6. SHATTER PARTICLE SYSTEM, STONE DUST PUFFS & GOTHIC COMBAT HERALDRY
 ***********************************************************************/
const activeDebris = [];
let currentAnimation = null;
let screenShakeTime = 0;

function triggerCombatHerald(title, subtitle = '', isWhiteAttacker = true) {
    // Subtle light flash only — zero center-screen text overlays to keep view 100% clean
    const flash = document.getElementById('impact-flash');
    if (flash) {
        flash.style.opacity = '0.35';
        setTimeout(() => { flash.style.opacity = '0'; }, 110);
    }
}

function spawnStoneDustPuff(worldPos, count = 8) {
    const dustMat = new THREE.MeshBasicMaterial({
        color: 0xd6d3c9,
        transparent: true,
        opacity: 0.45
    });
    for (let i = 0; i < count; i++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + Math.random() * 0.06, 0), dustMat.clone());
        puff.position.set(
            worldPos.x + (Math.random() - 0.5) * 0.35,
            0.05 + Math.random() * 0.08,
            worldPos.z + (Math.random() - 0.5) * 0.35
        );
        scene.add(puff);
        const angle = Math.random() * Math.PI * 2;
        const spd = 0.4 + Math.random() * 0.9;
        activeDebris.push({
            mesh: puff,
            isDust: true,
            vel: new THREE.Vector3(Math.cos(angle) * spd, 0.35 + Math.random() * 0.5, Math.sin(angle) * spd),
            life: 0.75
        });
    }
}

function spawnShatterEffect(worldPos, victimColor, attackerType) {
    soundFX.playShatter();
    const isVictimWhite = victimColor === 'w';
    const stoneMat = isVictimWhite ? whiteMarbleMat : blackObsidianMat;
    const trimMat = isVictimWhite ? antiqueGoldMat : crimsonBronzeMat;

    const heraldNames = {
        r: ['WAR ELEPHANT TRAMPLE', 'Ivory Tusks & Stone Crush'],
        n: ['DESTRIER LANCE IMPALE', 'Heavy Cavalry Charge'],
        b: ['INQUISITOR JUDGEMENT', 'Sanctum Relic Obliteration'],
        q: ['EMPRESS BLADE CLEAVE', 'Sovereign Execution'],
        k: ['MONARCH GREATSWORD CRUSH', 'Royal Decree'],
        p: ['HALBERDIER POLEARM STRIKE', 'Infantry Breach']
    };
    const [mainHerald, subHerald] = heraldNames[attackerType] || ['STONE SHATTERED', 'Direct Strike'];
    triggerCombatHerald(mainHerald, subHerald, !isVictimWhite);

    // Spawn stone dust cloud on impact
    spawnStoneDustPuff(worldPos, 18);

    // 46 Asymmetric Jagged Voronoi-like Stone & Metal Armor Shards
    const shardGeo = new THREE.DodecahedronGeometry(0.13, 0);
    for (let i = 0; i < 46; i++) {
        const mat = i % 4 === 0 ? trimMat : (i % 7 === 0 ? forgedSteelMat : stoneMat);
        const mesh = new THREE.Mesh(shardGeo, mat);
        mesh.position.set(
            worldPos.x + (Math.random() - 0.5) * 0.42,
            0.25 + Math.random() * 0.95,
            worldPos.z + (Math.random() - 0.5) * 0.42
        );
        // Non-uniform scaling for realistic fractured rock/stone splinters
        mesh.scale.set(
            0.35 + Math.random() * 1.15,
            0.25 + Math.random() * 0.95,
            0.40 + Math.random() * 1.20
        );
        mesh.castShadow = true;
        scene.add(mesh);

        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 4.4;
        activeDebris.push({
            mesh,
            vel: new THREE.Vector3(
                Math.cos(angle) * speed,
                2.5 + Math.random() * 4.2,
                Math.sin(angle) * speed
            ),
            rotVel: new THREE.Vector3(
                (Math.random() - 0.5) * 14,
                (Math.random() - 0.5) * 14,
                (Math.random() - 0.5) * 14
            ),
            life: 1.25
        });
    }

    // Ground Shockwave Ring
    const ringGeo = new THREE.RingGeometry(0.14, 0.28, 32);
    const ringMat = new THREE.MeshBasicMaterial({
        color: isVictimWhite ? 0xd4af37 : 0xe11d48,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(worldPos.x, 0.03, worldPos.z);
    scene.add(ring);
    activeDebris.push({ mesh: ring, isShockwave: true, life: 1.0 });
}

function spawnCathedralLightStrike(fromPos, toPos, moverColor) {
    const beamMat = new THREE.MeshBasicMaterial({
        color: moverColor === 'w' ? 0xfef08a : 0xf43f5e,
        transparent: true,
        opacity: 0.9
    });
    // Vertical Pillar of Sanctum Light / Ember striking target
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 6.5, 16), beamMat);
    pillar.position.set(toPos.x, 3.25, toPos.z);
    scene.add(pillar);
    activeDebris.push({ mesh: pillar, isShockwave: true, life: 0.7 });
}

function updateDebris(dt) {
    for (let i = activeDebris.length - 1; i >= 0; i--) {
        const item = activeDebris[i];
        if (item.isShockwave) {
            item.life -= dt * 2.1;
            const s = 1 + (1 - item.life) * 3.8;
            item.mesh.scale.set(s, s, 1);
            item.mesh.material.opacity = Math.max(0, item.life);
            if (item.life <= 0) {
                scene.remove(item.mesh);
                activeDebris.splice(i, 1);
            }
            continue;
        }

        if (item.isDust) {
            item.life -= dt * 1.1;
            item.mesh.position.addScaledVector(item.vel, dt);
            item.mesh.scale.multiplyScalar(1.03);
            item.mesh.material.opacity = Math.max(0, item.life * 0.5);
            if (item.life <= 0) {
                scene.remove(item.mesh);
                activeDebris.splice(i, 1);
            }
            continue;
        }

        item.life -= dt * 0.58;
        item.vel.y -= 14.5 * dt;
        item.mesh.position.addScaledVector(item.vel, dt);
        item.mesh.rotation.x += item.rotVel.x * dt;
        item.mesh.rotation.y += item.rotVel.y * dt;
        item.mesh.rotation.z += item.rotVel.z * dt;

        if (item.mesh.position.y < 0.05) {
            item.mesh.position.y = 0.05;
            item.vel.y *= -0.38;
            item.vel.x *= 0.70;
            item.vel.z *= 0.70;
        }

        if (item.life < 0.3) {
            item.mesh.scale.multiplyScalar(0.90);
        }

        if (item.life <= 0) {
            scene.remove(item.mesh);
            activeDebris.splice(i, 1);
        }
    }
}

/***********************************************************************
 * 7. CHESS GAME STATE, CLOCKS, VALIDATION & PVP / AI MODES
 ***********************************************************************/
const chess = new Chess();
const pieceMeshes = {};
let selectedSquare = null;
let legalMovesForSelected = [];

let gameMode = 'ai';
let autoFlipCamera = false;
let pendingPromotionMove = null;
let lastMoveSquares = null;

// Customizable Chess Match Timer State
let timeControl = {
    minutes: 10,
    increment: 0,
    isUntimed: false,
    label: '10+0'
};
let clockWhite = 600;
let clockBlack = 600;
let isClockPaused = false;
let timeoutWinner = null;

// Online PvP State (Supports both PeerJS WebRTC & Firestore Cloud Sync)
let db = null;
let auth = null;
let currentUser = null;
let activeRoomId = null;
let myOnlineColor = 'w';
let roomUnsubscribe = null;
let peerInstance = null;
let peerConn = null;
let lastSyncedEmoteId = null;
let lastResetCounter = 0;

const unicodePieces = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

function syncBoardMeshesFull() {
    Object.keys(pieceMeshes).forEach(sq => {
        scene.remove(pieceMeshes[sq]);
        delete pieceMeshes[sq];
    });

    const board = chess.board();
    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            const cell = board[r][f];
            if (cell) {
                const sq = files[f] + (8 - r);
                const mesh = createRealisticSculptedPiece(cell.type, cell.color, pieceMaterials);
                mesh.position.copy(squareToWorld(sq));
                mesh.userData.square = sq;
                scene.add(mesh);
                pieceMeshes[sq] = mesh;
            }
        }
    }
    clearHighlights();
    renderLastMoveBoxes();
    updateHUD();
}

function clearHighlights() {
    highlightMeshes.forEach(m => scene.remove(m));
    highlightMeshes.length = 0;
}

function renderLastMoveBoxes() {
    lastMoveMeshes.forEach(m => scene.remove(m));
    lastMoveMeshes.length = 0;
    if (!lastMoveSquares) return;

    [lastMoveSquares.from, lastMoveSquares.to].forEach(sq => {
        const pos = squareToWorld(sq);
        const box = createSquareBoxFrame(0xd4af37, 0.92, 0.04, 0.02);
        box.position.set(pos.x, 0.012, pos.z);
        scene.add(box);
        lastMoveMeshes.push(box);
    });
}

function showLegalHighlights(square, moves) {
    clearHighlights();

    const selPos = squareToWorld(square);
    const selBox = createSquareBoxFrame(0xfacc15, 0.94, 0.065, 0.04);
    selBox.position.set(selPos.x, 0.015, selPos.z);
    scene.add(selBox);
    highlightMeshes.push(selBox);

    moves.forEach(m => {
        const targetPos = squareToWorld(m.to);
        const isCapture = m.flags.includes('c') || m.flags.includes('e');

        const boxColor = isCapture ? 0xf43f5e : 0x10b981;
        const boxFrame = createSquareBoxFrame(boxColor, 0.92, isCapture ? 0.075 : 0.055, 0.035);
        boxFrame.position.set(targetPos.x, 0.015, targetPos.z);
        scene.add(boxFrame);
        highlightMeshes.push(boxFrame);

        const centerGeo = isCapture
            ? new THREE.RingGeometry(0.22, 0.30, 20)
            : new THREE.BoxGeometry(0.20, 0.02, 0.20);
        const centerMat = new THREE.MeshBasicMaterial({
            color: boxColor,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.78
        });
        const centerMesh = new THREE.Mesh(centerGeo, centerMat);
        if (isCapture) centerMesh.rotation.x = Math.PI / 2;
        centerMesh.position.set(targetPos.x, 0.02, targetPos.z);
        scene.add(centerMesh);
        highlightMeshes.push(centerMesh);
    });
}

function executeMoveAnimated(moveObj, isRemoteSync = false) {
    if (timeoutWinner) return;
    clearHighlights();
    selectedSquare = null;
    legalMovesForSelected = [];

    const result = chess.move(moveObj);
    if (!result) return;

    // Apply Fischer Increment (+X seconds) to the player who just completed their move
    if (!isRemoteSync && !timeControl.isUntimed && timeControl.increment > 0) {
        if (result.color === 'w') {
            clockWhite += timeControl.increment;
        } else {
            clockBlack += timeControl.increment;
        }
    }

    lastMoveSquares = { from: result.from, to: result.to };
    renderLastMoveBoxes();

    const attackerMesh = pieceMeshes[result.from];
    let victimSquare = result.to;

    if (result.flags.includes('e')) {
        victimSquare = result.to[0] + result.from[1];
    }

    const victimMesh = pieceMeshes[victimSquare];
    const startPos = squareToWorld(result.from);
    const endPos = squareToWorld(result.to);

    const isCapture = Boolean(victimMesh);
    const animStatusEl = document.getElementById('anim-status');
    animStatusEl.innerHTML = isCapture
        ? `<span class="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span> Combat Engagement!`
        : `<span class="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span> Marching...`;

    if (!isCapture) {
        soundFX.playMove(result.piece);
        spawnStoneDustPuff(startPos, 5);
    }

    if (attackerMesh && attackerMesh.userData.charRig) {
        const dx = endPos.x - startPos.x;
        const dz = endPos.z - startPos.z;
        attackerMesh.userData.charRig.rotation.y = Math.atan2(dx, dz);
    }

    delete pieceMeshes[result.from];
    if (victimMesh && victimSquare !== result.to) {
        delete pieceMeshes[victimSquare];
    }
    pieceMeshes[result.to] = attackerMesh;
    if (attackerMesh) attackerMesh.userData.square = result.to;

    let rookAnim = null;
    if (result.flags.includes('k') || result.flags.includes('q')) {
        const rank = result.color === 'w' ? '1' : '8';
        const rookFrom = result.flags.includes('k') ? 'h' + rank : 'a' + rank;
        const rookTo = result.flags.includes('k') ? 'f' + rank : 'd' + rank;
        const rMesh = pieceMeshes[rookFrom];
        if (rMesh) {
            delete pieceMeshes[rookFrom];
            pieceMeshes[rookTo] = rMesh;
            rMesh.userData.square = rookTo;
            rookAnim = {
                mesh: rMesh,
                from: squareToWorld(rookFrom),
                to: squareToWorld(rookTo)
            };
        }
    }

    currentAnimation = {
        attacker: attackerMesh,
        attackerType: result.piece,
        victim: victimMesh,
        victimColor: result.color === 'w' ? 'b' : 'w',
        startPos,
        endPos,
        isCapture,
        promotedTo: result.promotion || null,
        moverColor: result.color,
        targetSquare: result.to,
        rookAnim,
        elapsed: 0,
        duration: isCapture ? 1.15 : 0.65,
        shattered: false,
        lastDustStep: 0
    };

    if (gameMode === 'online' && !isRemoteSync && activeRoomId) {
        pushMoveToOnlineRoom(result);
    }
}

function finalizeMoveAfterAnimation(anim) {
    if (anim.attacker && anim.attacker.userData.charRig) {
        const ud = anim.attacker.userData;
        ud.charRig.rotation.y = ud.defaultYaw;
        ud.bodyGroup.rotation.set(0, 0, 0);
        ud.weaponGroup.rotation.set(ud.type === 'q' ? 0.35 : 0, 0, ud.type === 'q' ? -0.15 : 0);
        if (ud.extraLimbs.legs) {
            ud.extraLimbs.legs.forEach(l => l.rotation.set(0, 0, 0));
        }
    }

    spawnStoneDustPuff(anim.endPos, 6);

    if (anim.promotedTo && anim.attacker) {
        scene.remove(anim.attacker);
        const newMesh = createRealisticSculptedPiece(anim.promotedTo, anim.moverColor, pieceMaterials);
        newMesh.position.copy(anim.endPos);
        newMesh.userData.square = anim.targetSquare;
        scene.add(newMesh);
        pieceMeshes[anim.targetSquare] = newMesh;
        triggerCombatHerald('IMPERIAL CONSECRATION', 'Halberdier Promoted', anim.moverColor === 'w');
    }

    document.getElementById('anim-status').innerHTML =
        `<span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Sanctum Ready`;

    if (chess.in_check()) {
        soundFX.playCheck();
        triggerCombatHerald('CHECK', 'The Sovereign is Threatened', chess.turn() === 'b');
    }

    updateHUD();

    if (chess.game_over()) {
        showGameOverModal();
        return;
    }

    if (gameMode === 'local2p' && autoFlipCamera) {
        const nextTurn = chess.turn();
        camState.targetTheta = nextTurn === 'w' ? 0 : Math.PI;
    }

    if (gameMode === 'ai' && chess.turn() === 'b') {
        setTimeout(makeArchmageAIMove, 380);
    }
}


/***********************************************************************
 * 8. ARCHMAGE AI (MINIMAX + POSITIONAL EVALUATION — delegated to ai.js)
 ***********************************************************************/
function makeArchmageAIMove() {
    if (chess.game_over() || currentAnimation || gameMode !== 'ai') return;
    const bestMove = chooseBestMove(chess);
    if (bestMove) executeMoveAnimated(bestMove);
}

/***********************************************************************
 * 9. DUAL ONLINE PVP ENGINE (PEERJS WEBRTC + FIRESTORE CLOUD SYNC)
 ***********************************************************************/
async function initOnlinePvP() {
    // Check URL for ?room=XXXXXX auto-join parameter
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');

    try {
        if (typeof __firebase_config !== 'undefined' && __firebase_config) {
            const firebaseConfig = JSON.parse(__firebase_config);
            const app = initializeApp(firebaseConfig);
            auth = getAuth(app);
            db = getFirestore(app);

            if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                await signInWithCustomToken(auth, __initial_auth_token);
            } else {
                await signInAnonymously(auth);
            }

            onAuthStateChanged(auth, (user) => {
                currentUser = user;
                if (user && roomParam && roomParam.length === 6) {
                    joinOnlineRoom(roomParam.toUpperCase());
                }
            });
            return;
        }
    } catch (err) {
        console.warn("Firebase fallback to PeerJS WebRTC:", err);
    }

    if (roomParam && roomParam.length === 6) {
        setTimeout(() => joinOnlineRoom(roomParam.toUpperCase()), 600);
    }
}

function getRoomDocRef(roomCode) {
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'wizards-chess-3d';
    return doc(db, 'artifacts', appId, 'public', 'data', 'chess_rooms', roomCode);
}

function setupPeerHost(code, playerName) {
    if (typeof Peer === 'undefined') return;
    try {
        if (peerInstance) peerInstance.destroy();
        peerInstance = new Peer(`WIZCHESS_${code}`);
        peerInstance.on('connection', (conn) => {
            peerConn = conn;
            conn.on('open', () => {
                conn.send({ type: 'welcome', hostName: playerName });
            });
            conn.on('data', (data) => handlePeerData(data));
        });
    } catch (e) {}
}

function setupPeerGuest(code, playerName) {
    if (typeof Peer === 'undefined') return;
    try {
        if (peerInstance) peerInstance.destroy();
        peerInstance = new Peer();
        peerInstance.on('open', () => {
            const conn = peerInstance.connect(`WIZCHESS_${code}`);
            peerConn = conn;
            conn.on('open', () => {
                conn.send({ type: 'joined', guestName: playerName });
                document.getElementById('pvp-modal').classList.add('hidden');
                document.getElementById('pvp-modal').classList.remove('flex');
                showFloatingEmote(`⚔️ Connected to Room ${code} as Black Obsidian!`);
            });
            conn.on('data', (data) => handlePeerData(data));
        });
    } catch (e) {}
}

function handlePeerData(data) {
    if (!data || !data.type) return;
    if (data.type === 'welcome') {
        document.getElementById('white-player-name').textContent = data.hostName || 'White Host';
        if (data.timeControl) {
            applyTimeControlSettings(data.timeControl.minutes, data.timeControl.increment, false, true);
        }
    } else if (data.type === 'joined') {
        document.getElementById('black-player-name').textContent = data.guestName || 'Black Challenger';
        document.getElementById('room-wait-status').innerHTML =
            `<span class="w-2 h-2 rounded-full bg-emerald-400"></span> Connected vs. <b>${data.guestName}</b>!`;
        showFloatingEmote(`⚔️ ${data.guestName} joined the Sanctum!`);
    } else if (data.type === 'move') {
        clockWhite = data.clockW ?? clockWhite;
        clockBlack = data.clockB ?? clockBlack;
        executeMoveAnimated(data.move, true);
    } else if (data.type === 'timeControl') {
        applyTimeControlSettings(data.minutes, data.increment, data.restartMatch, true);
        showFloatingEmote(`⏱️ Timer set to ${timeControl.label}`);
    } else if (data.type === 'pauseClock') {
        isClockPaused = Boolean(data.isPaused);
        updatePauseButtonUI();
        updateHUD();
        showFloatingEmote(isClockPaused ? "⏸️ Match Clock Paused" : "▶️ Match Clock Resumed");
    } else if (data.type === 'emote') {
        showFloatingEmote(`${data.sender}: ${data.text}`);
    } else if (data.type === 'reset') {
        chess.reset();
        timeoutWinner = null;
        isClockPaused = false;
        updatePauseButtonUI();
        clockWhite = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
        clockBlack = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
        lastMoveSquares = null;
        syncBoardMeshesFull();
        showFloatingEmote("🔄 Opponent initiated a Rematch!");
    }
}

async function createOnlineRoom() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];

    const playerName = document.getElementById('input-player-name').value.trim() || 'White Host';
    myOnlineColor = 'w';
    activeRoomId = code;
    gameMode = 'online';

    chess.reset();
    timeoutWinner = null;
    isClockPaused = false;
    updatePauseButtonUI();
    clockWhite = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
    clockBlack = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
    lastMoveSquares = null;
    syncBoardMeshesFull();

    document.getElementById('active-room-box').classList.remove('hidden');
    document.getElementById('display-room-code').textContent = code;
    document.getElementById('pvp-btn-label').textContent = `Room: ${code}`;
    document.getElementById('online-badge').textContent = `Room ${code} (White)`;
    document.getElementById('white-player-name').textContent = playerName;

    camState.targetTheta = 0;
    setupPeerHost(code, playerName);

    if (currentUser && db) {
        try {
            const roomRef = getRoomDocRef(code);
            await setDoc(roomRef, {
                roomCode: code,
                hostUid: currentUser.uid,
                hostName: playerName,
                guestUid: '',
                guestName: 'Waiting...',
                movesJson: JSON.stringify([]),
                clockW: clockWhite,
                clockB: clockBlack,
                tcMinutes: timeControl.minutes,
                tcIncrement: timeControl.increment,
                isPaused: false,
                status: 'waiting',
                emoteJson: '',
                resetCounter: 0
            });
            subscribeToRoom(code);
        } catch (e) {}
    }
}

async function joinOnlineRoom(codeInput) {
    const code = (codeInput || document.getElementById('input-room-code').value).trim().toUpperCase();
    const errEl = document.getElementById('join-error-msg');
    errEl.classList.add('hidden');

    if (code.length !== 6) {
        errEl.textContent = "Please enter a valid 6-character Room Code.";
        errEl.classList.remove('hidden');
        return;
    }

    const playerName = document.getElementById('input-player-name').value.trim() || 'Black Challenger';
    myOnlineColor = 'b';
    activeRoomId = code;
    gameMode = 'online';

    chess.reset();
    timeoutWinner = null;
    syncBoardMeshesFull();

    camState.targetTheta = Math.PI;
    document.getElementById('active-room-box').classList.remove('hidden');
    document.getElementById('display-room-code').textContent = code;
    document.getElementById('pvp-btn-label').textContent = `Room: ${code}`;
    document.getElementById('online-badge').textContent = `Room ${code} (Black)`;
    document.getElementById('black-player-name').textContent = playerName;

    setupPeerGuest(code, playerName);

    if (currentUser && db) {
        try {
            const roomRef = getRoomDocRef(code);
            const snap = await getDoc(roomRef);
            if (snap.exists()) {
                const data = snap.data();
                myOnlineColor = data.hostUid === currentUser.uid ? 'w' : 'b';
                if (typeof data.tcMinutes === 'number') {
                    applyTimeControlSettings(data.tcMinutes, data.tcIncrement || 0, false, true);
                }
                if (myOnlineColor === 'b') {
                    await updateDoc(roomRef, {
                        guestUid: currentUser.uid,
                        guestName: playerName,
                        status: 'playing'
                    });
                }
                document.getElementById('pvp-modal').classList.add('hidden');
                document.getElementById('pvp-modal').classList.remove('flex');
                subscribeToRoom(code);
            }
        } catch (e) {}
    }
}

function subscribeToRoom(code) {
    if (roomUnsubscribe) roomUnsubscribe();
    const roomRef = getRoomDocRef(code);

    roomUnsubscribe = onSnapshot(roomRef, (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();

        document.getElementById('white-player-name').textContent = data.hostName || 'White Marble';
        document.getElementById('black-player-name').textContent = data.guestName || 'Black Obsidian';

        const waitEl = document.getElementById('room-wait-status');
        if (data.guestUid) {
            waitEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400"></span> Connected vs. <b>${data.guestName}</b>!`;
        }

        if (typeof data.tcMinutes === 'number' &&
            (data.tcMinutes !== timeControl.minutes || (data.tcIncrement || 0) !== timeControl.increment)) {
            applyTimeControlSettings(data.tcMinutes, data.tcIncrement || 0, false, true);
        }

        if (typeof data.isPaused === 'boolean' && data.isPaused !== isClockPaused) {
            isClockPaused = data.isPaused;
            updatePauseButtonUI();
            updateHUD();
        }

        if (data.resetCounter && data.resetCounter > lastResetCounter) {
            lastResetCounter = data.resetCounter;
            chess.reset();
            timeoutWinner = null;
            isClockPaused = false;
            updatePauseButtonUI();
            clockWhite = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
            clockBlack = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
            lastMoveSquares = null;
            syncBoardMeshesFull();
            showFloatingEmote("🔄 Rematch started!");
            return;
        }

        const remoteMoves = JSON.parse(data.movesJson || '[]');
        if (remoteMoves.length > chess.history().length) {
            const nextMove = remoteMoves[chess.history().length];
            if (nextMove) {
                clockWhite = data.clockW ?? clockWhite;
                clockBlack = data.clockB ?? clockBlack;
                executeMoveAnimated(nextMove, true);
            }
        }

        if (data.emoteJson) {
            try {
                const em = JSON.parse(data.emoteJson);
                if (em.id !== lastSyncedEmoteId) {
                    lastSyncedEmoteId = em.id;
                    showFloatingEmote(`${em.sender}: ${em.text}`);
                }
            } catch (e) {}
        }
    }, (err) => {
        console.warn("Room snapshot error:", err);
    });
}

async function pushMoveToOnlineRoom(moveResult) {
    const cleanMove = {
        from: moveResult.from,
        to: moveResult.to,
        promotion: moveResult.promotion || undefined
    };
    if (peerConn && peerConn.open) {
        peerConn.send({ type: 'move', move: cleanMove, clockW: clockWhite, clockB: clockBlack });
    }
    if (activeRoomId && db && currentUser) {
        try {
            const historyVerbose = chess.history({ verbose: true }).map(m => ({
                from: m.from,
                to: m.to,
                promotion: m.promotion || undefined
            }));
            await updateDoc(getRoomDocRef(activeRoomId), {
                movesJson: JSON.stringify(historyVerbose),
                clockW: clockWhite,
                clockB: clockBlack
            });
        } catch (e) {}
    }
}

async function sendEmote(text) {
    const myName = document.getElementById('input-player-name').value.trim() || (chess.turn() === 'w' ? 'White' : 'Black');
    if (gameMode === 'online' && activeRoomId) {
        showFloatingEmote(`${myName}: ${text}`);
        if (peerConn && peerConn.open) {
            peerConn.send({ type: 'emote', sender: myName, text });
        }
        if (db && currentUser) {
            const emotePayload = { id: Date.now() + Math.random(), sender: myName, text };
            lastSyncedEmoteId = emotePayload.id;
            try {
                await updateDoc(getRoomDocRef(activeRoomId), {
                    emoteJson: JSON.stringify(emotePayload)
                });
            } catch (e) {}
        }
    } else {
        showFloatingEmote(text);
    }
}

function showFloatingEmote(message) {
    const containerEl = document.getElementById('emote-container');
    const bubble = document.createElement('div');
    bubble.className = 'md3-card toast-item px-3 py-1.5 rounded-xl border border-amber-400/30 text-[11px] font-medium text-amber-100 shadow-lg';
    bubble.textContent = message;
    containerEl.appendChild(bubble);
    soundFX.playSelect();
    setTimeout(() => bubble.remove(), 2600);
}

/***********************************************************************
 * 10. RESPONSIVE CAMERA FRAMING, MULTI-TOUCH PINCH & ORBIT CONTROLS
 ***********************************************************************/
const cameraPresets = [
    { name: 'White View', theta: 0, phi: 0.88, radius: 12.6 },
    { name: 'Black View', theta: Math.PI, phi: 0.88, radius: 12.6 },
    { name: 'Side Arena', theta: Math.PI / 2, phi: 0.92, radius: 13.4 },
    { name: 'Top Grid View', theta: 0, phi: 0.25, radius: 14.0 }
];
let presetIndex = 0;

const camState = {
    theta: 0,
    phi: 0.88,
    radius: 12.6,
    targetTheta: 0,
    targetPhi: 0.88,
    targetRadius: 12.6,
    baseRadiusForPreset: 12.6,
    isDragging: false,
    dragDistance: 0,
    prevX: 0,
    prevY: 0
};

// Calculates optimal FOV and camera distance so the 8x8 board + borders fit any screen aspect ratio
function applyResponsiveCameraFraming(resetZoomToFit = false) {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const aspect = w / h;

    camera.aspect = aspect;

    // Widen vertical FOV on narrow portrait screens, keep crisp perspective on ultrawide
    if (aspect < 1.0) {
        camera.fov = Math.min(58, Math.max(40, 39 / Math.pow(aspect, 0.35)));
    } else {
        camera.fov = 38;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    // Board outer width with coordinate frame is ~10.6 world units
    const boardSpan = 10.8;
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
    const limitingFov = Math.min(vFovRad, hFovRad);

    const idealFitRadius = (boardSpan * 0.54) / Math.tan(limitingFov / 2);
    const clampedFitRadius = Math.max(11.4, Math.min(25.0, idealFitRadius));

    if (resetZoomToFit) {
        camState.targetRadius = clampedFitRadius;
    } else {
        camState.targetRadius = Math.max(camState.targetRadius, clampedFitRadius * 0.92);
    }
}

function updateCameraTransform() {
    camState.theta += (camState.targetTheta - camState.theta) * 0.12;
    camState.phi += (camState.targetPhi - camState.phi) * 0.12;
    camState.radius += (camState.targetRadius - camState.radius) * 0.12;

    const x = camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
    const y = camState.radius * Math.cos(camState.phi);
    const z = camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);

    let shakeX = 0, shakeY = 0;
    if (screenShakeTime > 0) {
        shakeX = (Math.random() - 0.5) * 0.26;
        shakeY = (Math.random() - 0.5) * 0.26;
    }

    camera.position.set(x + shakeX, y + shakeY, z);
    camera.lookAt(0, 0.28, 0);
}

/***********************************************************************
 * 11. RAYCASTING, POINTER & MULTI-TOUCH PINCH INTERACTION
 ***********************************************************************/
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const activePointers = new Map();
let initialPinchDistance = null;
let initialPinchRadius = null;

renderer.domElement.addEventListener('pointerdown', (e) => {
    soundFX.init();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
        camState.isDragging = true;
        camState.dragDistance = 0;
        camState.prevX = e.clientX;
        camState.prevY = e.clientY;
    } else if (activePointers.size === 2) {
        camState.isDragging = false;
        const pts = Array.from(activePointers.values());
        initialPinchDistance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        initialPinchRadius = camState.targetRadius;
    }
});

window.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointers.size === 2 && initialPinchDistance > 10) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const scale = initialPinchDistance / Math.max(20, dist);
        camState.targetRadius = Math.max(6.8, Math.min(26, initialPinchRadius * scale));
        return;
    }

    if (!camState.isDragging || activePointers.size > 1) return;
    const dx = e.clientX - camState.prevX;
    const dy = e.clientY - camState.prevY;
    camState.dragDistance += Math.hypot(dx, dy);
    camState.prevX = e.clientX;
    camState.prevY = e.clientY;

    camState.targetTheta -= dx * 0.0075;
    camState.targetPhi = Math.max(0.20, Math.min(1.42, camState.targetPhi - dy * 0.0065));
});

function handlePointerEnd(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
        initialPinchDistance = null;
    }
    if (!camState.isDragging) return;
    camState.isDragging = false;
    if (camState.dragDistance < 10) {
        handleBoardClick(e);
    }
}

window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);

renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    camState.targetRadius = Math.max(6.8, Math.min(26, camState.targetRadius + e.deltaY * 0.008));
}, { passive: false });

function handleBoardClick(e) {
    if (currentAnimation || chess.game_over() || timeoutWinner) return;
    if (gameMode === 'ai' && chess.turn() === 'b') return;
    if (gameMode === 'online' && chess.turn() !== myOnlineColor) {
        showFloatingEmote(`⏳ Waiting for ${myOnlineColor === 'w' ? 'Black' : 'White'}'s move...`);
        return;
    }

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const interactables = [...Object.values(squareMeshes), ...Object.values(pieceMeshes)];
    const hits = raycaster.intersectObjects(interactables, true);
    if (hits.length === 0) {
        selectedSquare = null;
        legalMovesForSelected = [];
        clearHighlights();
        return;
    }

    let obj = hits[0].object;
    while (obj && !obj.userData.square) {
        obj = obj.parent;
    }
    if (!obj || !obj.userData.square) return;

    const clickedSquare = obj.userData.square;

    const candidateMove = legalMovesForSelected.find(m => m.to === clickedSquare);
    if (selectedSquare && candidateMove) {
        if (candidateMove.flags.includes('p')) {
            pendingPromotionMove = { from: selectedSquare, to: clickedSquare };
            document.getElementById('promotion-modal').classList.remove('hidden');
            document.getElementById('promotion-modal').classList.add('flex');
            return;
        }
        executeMoveAnimated({ from: selectedSquare, to: clickedSquare });
        return;
    }

    const pieceOnSq = chess.get(clickedSquare);
    if (pieceOnSq && pieceOnSq.color === chess.turn()) {
        selectedSquare = clickedSquare;
        legalMovesForSelected = chess.moves({ square: clickedSquare, verbose: true });
        soundFX.playSelect();
        showLegalHighlights(clickedSquare, legalMovesForSelected);
    } else {
        selectedSquare = null;
        legalMovesForSelected = [];
        clearHighlights();
    }
}

document.querySelectorAll('.promo-choice').forEach(btn => {
    btn.addEventListener('click', () => {
        const promoPiece = btn.getAttribute('data-promo');
        document.getElementById('promotion-modal').classList.add('hidden');
        document.getElementById('promotion-modal').classList.remove('flex');
        if (pendingPromotionMove) {
            executeMoveAnimated({
                from: pendingPromotionMove.from,
                to: pendingPromotionMove.to,
                promotion: promoPiece
            });
            pendingPromotionMove = null;
        }
    });
});

/***********************************************************************
 * 12. HUD UPDATES, DUAL CHESS CLOCKS, TIME CONTROLS & NAVIGATION
 ***********************************************************************/
function formatClock(sec) {
    if (timeControl.isUntimed) return '∞';
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function applyTimeControlSettings(minutes, increment, shouldResetClocks = true, isRemoteSync = false) {
    const mins = Math.max(0, Math.min(180, parseInt(minutes, 10) || 0));
    const inc = Math.max(0, Math.min(60, parseInt(increment, 10) || 0));

    timeControl.minutes = mins;
    timeControl.increment = inc;
    timeControl.isUntimed = mins === 0;
    timeControl.label = mins === 0 ? '∞' : (inc > 0 ? `${mins}|${inc}` : `${mins}+0`);

    if (shouldResetClocks) {
        clockWhite = timeControl.isUntimed ? 0 : mins * 60;
        clockBlack = timeControl.isUntimed ? 0 : mins * 60;
        timeoutWinner = null;
        isClockPaused = false;
        updatePauseButtonUI();
    }

    // Highlight matching preset button
    document.querySelectorAll('.tc-preset-btn').forEach(btn => {
        const bMin = parseInt(btn.getAttribute('data-min'), 10);
        const bInc = parseInt(btn.getAttribute('data-inc'), 10);
        if (bMin === mins && bInc === inc) {
            btn.className = "tc-preset-btn md3-btn py-1.5 px-1 rounded-lg bg-amber-500/25 border border-amber-400/50 text-[10px] font-semibold text-amber-100 flex flex-col items-center";
        } else {
            btn.className = "tc-preset-btn md3-btn py-1.5 px-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-semibold text-slate-300 flex flex-col items-center";
        }
    });

    document.getElementById('active-tc-badge').textContent = timeControl.label;
    updateHUD();

    if (gameMode === 'online' && !isRemoteSync && activeRoomId) {
        if (peerConn && peerConn.open) {
            peerConn.send({
                type: 'timeControl',
                minutes: mins,
                increment: inc,
                restartMatch: shouldResetClocks
            });
        }
        if (db && currentUser) {
            try {
                updateDoc(getRoomDocRef(activeRoomId), {
                    tcMinutes: mins,
                    tcIncrement: inc,
                    clockW: clockWhite,
                    clockB: clockBlack
                });
            } catch (e) {}
        }
    }
}

function updatePauseButtonUI() {
    const iconEl = document.getElementById('pause-clock-icon');
    const labelEl = document.getElementById('pause-clock-label');
    const pauseBadge = document.getElementById('hud-pause-badge');
    if (isClockPaused) {
        iconEl.textContent = 'play_arrow';
        labelEl.textContent = 'Resume';
        pauseBadge.classList.remove('hidden');
    } else {
        iconEl.textContent = 'pause';
        labelEl.textContent = 'Pause Clock';
        pauseBadge.classList.add('hidden');
    }
}

setInterval(() => {
    if (timeControl.isUntimed || isClockPaused || timeoutWinner || chess.game_over() || currentAnimation || chess.history().length === 0) {
        return;
    }
    if (chess.turn() === 'w') {
        clockWhite = Math.max(0, clockWhite - 1);
        if (clockWhite === 0) {
            timeoutWinner = 'b';
            soundFX.playCheck();
            updateHUD();
            showGameOverModal();
            return;
        }
    } else {
        clockBlack = Math.max(0, clockBlack - 1);
        if (clockBlack === 0) {
            timeoutWinner = 'w';
            soundFX.playCheck();
            updateHUD();
            showGameOverModal();
            return;
        }
    }
    updateClockDisplaysOnly();
}, 1000);

function updateClockDisplaysOnly() {
    const wStr = formatClock(clockWhite);
    const bStr = formatClock(clockBlack);
    document.getElementById('clock-w').textContent = wStr;
    document.getElementById('clock-b').textContent = bStr;

    const hudClock = document.getElementById('hud-active-clock');
    const hudDivider = document.getElementById('hud-clock-divider');
    const turnPill = document.getElementById('minimal-turn-pill');

    if (timeControl.isUntimed) {
        hudClock.classList.add('hidden');
        hudDivider.classList.add('hidden');
        turnPill.className = "md3-card rounded-full px-3 py-1.5 flex items-center gap-2 border border-white/10 shadow-lg transition-colors duration-300";
    } else {
        hudClock.classList.remove('hidden');
        hudDivider.classList.remove('hidden');
        const activeSec = chess.turn() === 'w' ? clockWhite : clockBlack;
        hudClock.textContent = formatClock(activeSec);

        if (activeSec <= 30 && !isClockPaused) {
            hudClock.className = "font-mono-code text-[11px] font-extrabold text-rose-300 tracking-tight animate-pulse";
            turnPill.className = "md3-card rounded-full px-3 py-1.5 flex items-center gap-2 border border-rose-500/60 shadow-[0_0_15px_rgba(244,63,94,0.35)] transition-colors duration-300";
        } else {
            hudClock.className = "font-mono-code text-[11px] font-bold text-amber-200 tracking-tight";
            turnPill.className = "md3-card rounded-full px-3 py-1.5 flex items-center gap-2 border border-white/10 shadow-lg transition-colors duration-300";
        }
    }
}

function updateHUD() {
    const turn = chess.turn();
    const turnText = document.getElementById('turn-text');
    const turnDot = document.getElementById('turn-dot');
    const statusBadge = document.getElementById('status-badge');
    const wPill = document.getElementById('white-clock-pill');
    const bPill = document.getElementById('black-clock-pill');

    updateClockDisplaysOnly();

    if (turn === 'w') {
        turnText.textContent = "White";
        turnText.className = "text-[11px] font-semibold tracking-wider uppercase text-amber-100";
        turnDot.className = "w-2 h-2 rounded-full bg-amber-100 shadow-[0_0_6px_#fef3c7]";
        wPill.className = "p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 flex flex-col justify-between transition-all";
        bPill.className = "p-2.5 rounded-xl bg-white/5 border border-white/10 opacity-70 flex flex-col justify-between transition-all";
    } else {
        turnText.textContent = gameMode === 'ai' ? "AI Turn" : "Black";
        turnText.className = "text-[11px] font-semibold tracking-wider uppercase text-rose-200";
        turnDot.className = "w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_#f43f5e]";
        bPill.className = "p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/50 flex flex-col justify-between transition-all";
        wPill.className = "p-2.5 rounded-xl bg-white/5 border border-white/10 opacity-70 flex flex-col justify-between transition-all";
    }

    if (timeoutWinner) {
        statusBadge.classList.remove('hidden');
        statusBadge.textContent = 'TIME';
    } else if (chess.in_check()) {
        statusBadge.classList.remove('hidden');
        statusBadge.textContent = chess.in_checkmate() ? 'MATE' : 'CHECK';
    } else {
        statusBadge.classList.add('hidden');
    }

    const history = chess.history({ verbose: true });
    document.getElementById('move-counter').textContent = `${history.length} ply`;
    const moveListEl = document.getElementById('move-list');

    if (history.length === 0) {
        moveListEl.innerHTML = `<div class="text-slate-500 italic text-center py-3 font-sans text-[11px]">No moves recorded yet.</div>`;
    } else {
        let html = '';
        for (let i = 0; i < history.length; i += 2) {
            const moveNum = Math.floor(i / 2) + 1;
            const wMove = history[i];
            const bMove = history[i + 1];
            const wCap = wMove.captured ? '⚔' : '';
            const bCap = bMove && bMove.captured ? '⚔' : '';
            html += `
                <div class="flex items-center justify-between px-2.5 py-1 rounded-xl ${i + 2 >= history.length ? 'bg-amber-500/15 border border-amber-400/20' : 'bg-white/5'}">
                    <span class="text-slate-500 w-7">${moveNum}.</span>
                    <span class="flex-1 font-semibold text-amber-100">${wMove.san} <span class="text-rose-400 text-[10px]">${wCap}</span></span>
                    <span class="flex-1 font-semibold text-rose-200">${bMove ? bMove.san : ''} <span class="text-rose-400 text-[10px]">${bCap}</span></span>
                </div>
            `;
        }
        moveListEl.innerHTML = html;
        moveListEl.scrollTop = moveListEl.scrollHeight;
    }

    const capWhite = [];
    const capBlack = [];
    history.forEach(m => {
        if (m.captured) {
            if (m.color === 'w') capBlack.push(unicodePieces[m.captured]);
            else capWhite.push(unicodePieces[m.captured]);
        }
    });

    document.getElementById('captured-black').textContent = capBlack.join('');
    document.getElementById('captured-white').textContent = capWhite.join('');

    const matDiff = Math.round(evaluateBoard(chess) / 100);
    const evalEl = document.getElementById('eval-score');
    if (matDiff > 0) evalEl.textContent = `Marble +${matDiff}`;
    else if (matDiff < 0) evalEl.textContent = `Obsidian +${Math.abs(matDiff)}`;
    else evalEl.textContent = `Even`;
}

function showGameOverModal() {
    const modal = document.getElementById('gameover-modal');
    const title = document.getElementById('gameover-title');
    const sub = document.getElementById('gameover-subtitle');

    if (timeoutWinner) {
        const winner = timeoutWinner === 'w' ? 'White Marble' : 'Black Obsidian';
        title.textContent = 'Victory on Time';
        sub.textContent = `${winner} prevails as the opponent's hourglass runs out!`;
    } else if (chess.in_checkmate()) {
        const winner = chess.turn() === 'w' ? 'Black Obsidian' : 'White Marble';
        title.textContent = 'Checkmate in the Sanctum';
        sub.textContent = `${winner} shatters the opposing monarch's defense!`;
    } else {
        title.textContent = 'Stalemate / Draw';
        sub.textContent = 'The ancient duel concludes in an eternal balance.';
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

// TIME CONTROL PRESET & CUSTOM BUILDER LISTENERS
document.querySelectorAll('.tc-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        soundFX.init();
        const mins = parseInt(btn.getAttribute('data-min'), 10);
        const inc = parseInt(btn.getAttribute('data-inc'), 10);
        applyTimeControlSettings(mins, inc, true, false);
        showFloatingEmote(`⏱️ Time Control: ${timeControl.label}`);
    });
});

document.getElementById('btn-toggle-custom-tc').addEventListener('click', () => {
    soundFX.init();
    const panel = document.getElementById('custom-tc-panel');
    panel.classList.toggle('hidden');
});

document.getElementById('btn-apply-custom-tc').addEventListener('click', () => {
    soundFX.init();
    const mins = parseInt(document.getElementById('input-custom-min').value, 10) || 10;
    const inc = parseInt(document.getElementById('input-custom-inc').value, 10) || 0;
    applyTimeControlSettings(mins, inc, true, false);
    document.getElementById('custom-tc-panel').classList.add('hidden');
    showFloatingEmote(`⏱️ Custom Timer Set: ${timeControl.label}`);
});

document.getElementById('btn-pause-clock').addEventListener('click', () => {
    soundFX.init();
    if (timeControl.isUntimed) {
        showFloatingEmote("∞ Match is currently Untimed");
        return;
    }
    isClockPaused = !isClockPaused;
    updatePauseButtonUI();
    updateHUD();
    showFloatingEmote(isClockPaused ? "⏸️ Match Clock Paused" : "▶️ Match Clock Resumed");

    if (gameMode === 'online' && activeRoomId) {
        if (peerConn && peerConn.open) {
            peerConn.send({ type: 'pauseClock', isPaused: isClockPaused });
        }
        if (db && currentUser) {
            try {
                updateDoc(getRoomDocRef(activeRoomId), { isPaused: isClockPaused });
            } catch (e) {}
        }
    }
});

// OPTIONS DRAWER TOGGLE LOGIC
const optionsDrawer = document.getElementById('options-drawer');
const optionsBackdrop = document.getElementById('options-backdrop');

function openOptionsDrawer() {
    soundFX.init();
    optionsBackdrop.classList.remove('hidden');
    optionsDrawer.classList.remove('translate-x-full');
}

function closeOptionsDrawer() {
    optionsDrawer.classList.add('translate-x-full');
    optionsBackdrop.classList.add('hidden');
}

document.getElementById('btn-open-options').addEventListener('click', openOptionsDrawer);
document.getElementById('btn-close-options').addEventListener('click', closeOptionsDrawer);
optionsBackdrop.addEventListener('click', closeOptionsDrawer);

document.getElementById('btn-quick-fit').addEventListener('click', () => {
    soundFX.init();
    applyResponsiveCameraFraming(true);
});

document.getElementById('btn-autofit').addEventListener('click', () => {
    applyResponsiveCameraFraming(true);
    closeOptionsDrawer();
});

document.getElementById('btn-pvp-lobby').addEventListener('click', () => {
    soundFX.init();
    closeOptionsDrawer();
    document.getElementById('pvp-modal').classList.remove('hidden');
    document.getElementById('pvp-modal').classList.add('flex');
});

document.getElementById('btn-close-pvp').addEventListener('click', () => {
    document.getElementById('pvp-modal').classList.add('hidden');
    document.getElementById('pvp-modal').classList.remove('flex');
});

document.getElementById('btn-create-room').addEventListener('click', createOnlineRoom);
document.getElementById('btn-join-room').addEventListener('click', () => joinOnlineRoom());

function copyTextToClipboard(text, statusEl, defaultText) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    statusEl.textContent = 'Copied!';
    setTimeout(() => { statusEl.textContent = defaultText; }, 1800);
}

document.getElementById('btn-copy-code').addEventListener('click', () => {
    if (!activeRoomId) return;
    copyTextToClipboard(activeRoomId, document.getElementById('copy-code-text'), 'Code');
});

document.getElementById('btn-copy-link').addEventListener('click', () => {
    if (!activeRoomId) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${activeRoomId}`;
    copyTextToClipboard(url, document.getElementById('copy-link-text'), 'Invite Link');
});

function highlightActiveModeButtons() {
    const aiBtn = document.getElementById('btn-mode-ai');
    const p2Btn = document.getElementById('btn-mode-2p');
    if (gameMode === 'ai') {
        aiBtn.className = "md3-btn py-2 px-2 rounded-xl bg-amber-500/25 border border-amber-400/50 text-amber-100 text-[11px] font-semibold flex flex-col items-center gap-1";
        p2Btn.className = "md3-btn py-2 px-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[11px] font-semibold flex flex-col items-center gap-1";
    } else if (gameMode === 'local2p') {
        p2Btn.className = "md3-btn py-2 px-2 rounded-xl bg-amber-500/25 border border-amber-400/50 text-amber-100 text-[11px] font-semibold flex flex-col items-center gap-1";
        aiBtn.className = "md3-btn py-2 px-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[11px] font-semibold flex flex-col items-center gap-1";
    }
}

function activateLocal2PMode() {
    gameMode = 'local2p';
    autoFlipCamera = true;
    document.getElementById('online-badge').textContent = 'Mode: 2P Pass & Play';
    document.getElementById('autoflip-label').textContent = 'Auto-Flip: On';
    document.getElementById('pvp-modal').classList.add('hidden');
    document.getElementById('pvp-modal').classList.remove('flex');
    highlightActiveModeButtons();
    closeOptionsDrawer();
    showFloatingEmote("⚔️ 2P Pass & Play Active");
}

document.getElementById('btn-start-local-2p').addEventListener('click', activateLocal2PMode);
document.getElementById('btn-mode-2p').addEventListener('click', activateLocal2PMode);

document.getElementById('btn-mode-ai').addEventListener('click', () => {
    gameMode = 'ai';
    document.getElementById('online-badge').textContent = 'Mode: vs. Archmage AI';
    highlightActiveModeButtons();
    closeOptionsDrawer();
    if (chess.turn() === 'b' && !chess.game_over()) {
        makeArchmageAIMove();
    }
});

document.getElementById('btn-autoflip').addEventListener('click', () => {
    autoFlipCamera = !autoFlipCamera;
    document.getElementById('autoflip-label').textContent = autoFlipCamera ? 'Auto-Flip: On' : 'Auto-Flip: Off';
});

let highLighting = true;
document.getElementById('btn-lighting').addEventListener('click', () => {
    highLighting = !highLighting;
    ambientLight.intensity = highLighting ? 0.95 : 0.45;
    moonLight.intensity = highLighting ? 1.55 : 0.9;
    document.getElementById('lighting-label').textContent = highLighting ? 'Torches: High' : 'Torches: Dim';
});

document.querySelectorAll('.cam-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        presetIndex = parseInt(btn.getAttribute('data-cam'), 10);
        const p = cameraPresets[presetIndex];
        camState.targetTheta = p.theta;
        camState.targetPhi = p.phi;
        applyResponsiveCameraFraming(true);
        closeOptionsDrawer();
    });
});

document.getElementById('btn-undo').addEventListener('click', () => {
    if (currentAnimation || gameMode === 'online') return;
    if (gameMode === 'ai') {
        chess.undo();
        chess.undo();
    } else {
        chess.undo();
    }
    lastMoveSquares = null;
    syncBoardMeshesFull();
    closeOptionsDrawer();
});

document.getElementById('btn-sound').addEventListener('click', () => {
    soundFX.enabled = !soundFX.enabled;
    document.getElementById('sound-icon').textContent = soundFX.enabled ? 'volume_up' : 'volume_off';
    document.getElementById('sound-label').textContent = soundFX.enabled ? 'Audio On' : 'Muted';
});

document.querySelectorAll('.emote-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        soundFX.init();
        sendEmote(btn.getAttribute('data-emote'));
        closeOptionsDrawer();
    });
});

async function resetGame() {
    currentAnimation = null;
    chess.reset();
    timeoutWinner = null;
    isClockPaused = false;
    updatePauseButtonUI();
    clockWhite = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
    clockBlack = timeControl.isUntimed ? 0 : timeControl.minutes * 60;
    lastMoveSquares = null;
    syncBoardMeshesFull();
    document.getElementById('gameover-modal').classList.add('hidden');
    document.getElementById('gameover-modal').classList.remove('flex');
    closeOptionsDrawer();

    if (gameMode === 'online' && activeRoomId) {
        if (peerConn && peerConn.open) {
            peerConn.send({ type: 'reset' });
        }
        if (db && currentUser) {
            lastResetCounter++;
            try {
                await updateDoc(getRoomDocRef(activeRoomId), {
                    movesJson: JSON.stringify([]),
                    clockW: clockWhite,
                    clockB: clockBlack,
                    isPaused: false,
                    resetCounter: lastResetCounter
                });
            } catch (e) {}
        }
    }
}

document.getElementById('btn-reset').addEventListener('click', resetGame);
document.getElementById('btn-modal-restart').addEventListener('click', resetGame);
document.getElementById('btn-modal-close').addEventListener('click', () => {
    document.getElementById('gameover-modal').classList.add('hidden');
    document.getElementById('gameover-modal').classList.remove('flex');
});

window.addEventListener('resize', () => applyResponsiveCameraFraming(false));
window.addEventListener('orientationchange', () => {
    setTimeout(() => applyResponsiveCameraFraming(true), 150);
});

/***********************************************************************
 * 13. MAIN RENDER & WEIGHTY ANATOMICAL CHARACTER ANIMATION LOOP
 ***********************************************************************/
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    if (screenShakeTime > 0) screenShakeTime -= dt;

    // 1. Flicker Gothic Torches
    torchLights.forEach((light, idx) => {
        light.intensity = 1.35 + Math.sin(elapsed * 9 + idx * 2.1) * 0.18;
        const flame = torchFlames[idx];
        if (flame) {
            flame.scale.y = 0.9 + Math.sin(elapsed * 12 + idx) * 0.18;
            flame.rotation.y = elapsed * 2;
        }
    });

    // 2. Float Cathedral Dust Motes
    const posAttr = dustGeo.attributes.position;
    for (let i = 0; i < dustCount; i++) {
        let y = posAttr.getY(i) + dt * 0.20;
        if (y > 12) y = 0;
        posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    // 3. Subtle Living Stone Idle Animations
    Object.values(pieceMeshes).forEach(mesh => {
        if (currentAnimation && (mesh === currentAnimation.attacker || mesh === currentAnimation.victim)) {
            return;
        }
        const ud = mesh.userData;
        const phase = ud.phaseOffset + elapsed * 1.9;

        // Subtle weighty stone breathing
        ud.bodyGroup.position.y = Math.sin(phase) * 0.008;

        if (ud.type === 'r') {
            // Imperial War Elephant: Multi-segment trunk S-curve breathing & ear fan
            if (ud.extraLimbs.trunkSegments) {
                ud.extraLimbs.trunkSegments.forEach((seg, idx) => {
                    seg.rotation.z = Math.sin(phase + idx * 0.45) * 0.04;
                    seg.rotation.x = (idx < 3 ? -0.18 : 0.28) + Math.cos(phase + idx * 0.35) * 0.05;
                });
            }
            if (ud.extraLimbs.ears) {
                ud.extraLimbs.ears[0].rotation.y = -0.38 + Math.sin(phase * 1.2) * 0.08;
                ud.extraLimbs.ears[1].rotation.y = 0.38 - Math.sin(phase * 1.2) * 0.08;
            }
        } else if (ud.type === 'n') {
            // Destrier Warhorse: Subtle head toss & poised stance
            ud.headGroup.rotation.x = Math.sin(phase * 1.3) * 0.06;
        } else if (ud.type === 'b') {
            // High Cathedral Inquisitor: Swinging incense censer pendulum & rotating relic
            if (ud.extraLimbs.censer) {
                ud.extraLimbs.censer.rotation.z = Math.sin(phase * 1.6) * 0.18;
                ud.extraLimbs.censer.rotation.x = Math.cos(phase * 1.6) * 0.12;
            }
            if (ud.extraLimbs.relicCrystal) {
                ud.extraLimbs.relicCrystal.rotation.y = elapsed * 1.8;
            }
        } else if (ud.type === 'q') {
            // Battle-Empress: Rotating sovereign orb rings
            if (ud.extraLimbs.orbGroup) {
                ud.extraLimbs.orbGroup.children[1].rotation.x = elapsed * 1.5;
                ud.extraLimbs.orbGroup.children[2].rotation.y = elapsed * 1.8;
            }
        }

        if (selectedSquare && ud.square === selectedSquare) {
            mesh.position.y = 0.12 + Math.sin(elapsed * 5) * 0.03;
        } else {
            mesh.position.y = 0;
        }
    });

    // 4. Weighty Anatomical Move & Brutal Medieval Combat Sequences
    if (currentAnimation) {
        const anim = currentAnimation;
        anim.elapsed += dt;
        const t = Math.min(1, anim.elapsed / anim.duration);

        if (anim.attacker) {
            const ud = anim.attacker.userData;

            if (!anim.isCapture) {
                const smooth = t * t * (3 - 2 * t);
                anim.attacker.position.lerpVectors(anim.startPos, anim.endPos, smooth);

                if (anim.attackerType === 'n') {
                    // Destrier Warhorse Gallop & Vault over pieces
                    anim.attacker.position.y = Math.sin(t * Math.PI) * 1.35;
                    ud.bodyGroup.rotation.x = Math.cos(t * Math.PI) * -0.32;
                    if (ud.extraLimbs.legs) {
                        ud.extraLimbs.legs[2].rotation.x = -0.65 * Math.sin(t * Math.PI);
                        ud.extraLimbs.legs[3].rotation.x = -0.45 * Math.sin(t * Math.PI);
                    }
                } else if (anim.attackerType === 'r') {
                    // Imperial War Elephant Heavy 4-Leg Articulated Stride with Dust Puffs
                    const stride = t * Math.PI * 4;
                    anim.attacker.position.y = Math.abs(Math.sin(stride)) * 0.06;
                    ud.bodyGroup.rotation.z = Math.sin(stride) * 0.045;
                    if (ud.extraLimbs.legs) {
                        ud.extraLimbs.legs[0].rotation.x = Math.sin(stride) * 0.35;
                        ud.extraLimbs.legs[1].rotation.x = -Math.sin(stride) * 0.35;
                        ud.extraLimbs.legs[2].rotation.x = -Math.sin(stride) * 0.35;
                        ud.extraLimbs.legs[3].rotation.x = Math.sin(stride) * 0.35;
                    }
                    if (t - anim.lastDustStep > 0.25) {
                        anim.lastDustStep = t;
                        spawnStoneDustPuff(anim.attacker.position, 4);
                    }
                } else {
                    // Heavy Stone March / Liturgical Glide
                    const steps = t * Math.PI * 3;
                    anim.attacker.position.y = Math.abs(Math.sin(steps)) * 0.07;
                    ud.bodyGroup.rotation.z = Math.sin(steps) * 0.05;
                }
            } else {
                // BRUTAL WIZARD'S CHESS COMBAT & SHATTER SEQUENCE
                if (t < 0.50) {
                    // Phase 1: Heavy Charge & Weapon / Trunk Wind-Up
                    const p = t / 0.50;
                    const stopRatio = anim.attackerType === 'b' ? 0.42 : 0.76;
                    const strikePos = new THREE.Vector3().lerpVectors(anim.startPos, anim.endPos, stopRatio);
                    anim.attacker.position.lerpVectors(anim.startPos, strikePos, p);

                    if (anim.attackerType === 'n') {
                        // Warhorse rears high on hindlegs
                        ud.bodyGroup.rotation.x = -p * 0.55;
                        anim.attacker.position.y = Math.sin(p * Math.PI) * 0.75;
                    } else if (anim.attackerType === 'r') {
                        // Elephant raises head & curls trunk high overhead
                        ud.headGroup.rotation.x = -p * 0.45;
                        if (ud.extraLimbs.trunkSegments) {
                            ud.extraLimbs.trunkSegments.forEach(s => { s.rotation.x = -p * 0.35; });
                        }
                    } else if (anim.attackerType === 'k') {
                        // King raises massive two-handed broadsword high overhead
                        ud.weaponGroup.position.y = 0.88 + p * 0.55;
                        ud.weaponGroup.rotation.x = -p * 2.1;
                    } else {
                        ud.bodyGroup.rotation.x = -p * 0.32;
                        ud.weaponGroup.rotation.x = -p * 0.95;
                    }
                } else if (t < 0.72) {
                    // Phase 2: Lethal Downward Cleave / Gore / Lance Impale
                    const p = (t - 0.50) / 0.22;

                    if (anim.attackerType === 'r') {
                        ud.headGroup.rotation.x = -0.45 + p * 0.75;
                        if (ud.extraLimbs.trunkSegments) {
                            ud.extraLimbs.trunkSegments.forEach(s => { s.rotation.x = -0.35 + p * 0.65; });
                        }
                    } else if (anim.attackerType === 'k') {
                        ud.weaponGroup.position.y = 1.43 - p * 0.55;
                        ud.weaponGroup.rotation.x = -2.1 + p * 2.6;
                    } else {
                        ud.bodyGroup.rotation.x = -0.32 + p * 0.68;
                        ud.weaponGroup.rotation.x = -0.95 + p * 2.15;
                    }

                    if (!anim.shattered && p > 0.38) {
                        anim.shattered = true;
                        soundFX.playAttack(anim.attackerType);
                        screenShakeTime = 0.38;

                        if (anim.attackerType === 'b') {
                            spawnCathedralLightStrike(anim.attacker.position, anim.endPos, anim.moverColor);
                        }
                        if (anim.victim) {
                            spawnShatterEffect(anim.victim.position, anim.victimColor, anim.attackerType);
                            scene.remove(anim.victim);
                        }
                    }
                } else {
                    // Phase 3: Advance into conquered square & recover stance
                    const p = (t - 0.72) / 0.28;
                    const stopRatio = anim.attackerType === 'b' ? 0.42 : 0.76;
                    const strikePos = new THREE.Vector3().lerpVectors(anim.startPos, anim.endPos, stopRatio);
                    anim.attacker.position.lerpVectors(strikePos, anim.endPos, p);
                    anim.attacker.position.y = 0;
                    ud.bodyGroup.rotation.x = (1 - p) * 0.36;
                    ud.headGroup.rotation.x = 0;
                    if (anim.attackerType === 'k') {
                        ud.weaponGroup.position.y = 0.88;
                        ud.weaponGroup.rotation.x = (1 - p) * 0.5;
                    } else {
                        ud.weaponGroup.rotation.x = (1 - p) * 1.2;
                    }
                }
            }
        }

        if (anim.rookAnim) {
            const smooth = t * t * (3 - 2 * t);
            anim.rookAnim.mesh.position.lerpVectors(anim.rookAnim.from, anim.rookAnim.to, smooth);
        }

        if (t >= 1) {
            if (anim.attacker) {
                anim.attacker.position.copy(anim.endPos);
            }
            const finished = currentAnimation;
            currentAnimation = null;
            finalizeMoveAfterAnimation(finished);
        }
    }

    // 5. Update Shattered Stone Shards, Dust Clouds & Shockwaves
    updateDebris(dt);

    // 6. Update Orbit Camera
    updateCameraTransform();

    renderer.render(scene, camera);
}

function bootApp() {
    applyResponsiveCameraFraming(true);
    syncBoardMeshesFull();
    initOnlinePvP();
    animate();
}

if (document.readyState === 'complete') {
    bootApp();
} else {
    window.addEventListener('load', bootApp, { once: true });
}
