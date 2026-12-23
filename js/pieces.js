/* global THREE */
/**
 * Procedurally sculpted 3D Gothic chess guardians (Three.js).
 * Includes Imperial War Elephant (Rook), Armored Destrier Cavalier (Knight),
 * Cathedral Inquisitor (Bishop), Battle-Empress (Queen), Sovereign Monarch (King),
 * and Halberdier Foot Guard (Pawn).
 */

/***********************************************************************
 * 5. REALISTIC SCULPTED ANATOMICAL CHARACTERS (DARK SOULS / WIZARD'S CHESS)
 *    - Multi-segment anatomical sculpting, Lathe profiles, layered Gothic plate,
 *      fluted drapery, realistic weapons, and articulated limbs.
 ***********************************************************************/
function addShadowedVisorEyes(parentGroup, relicMat, yPos, zPos, sep = 0.042) {
    const eyeGeo = new THREE.SphereGeometry(0.014, 8, 8);
    const leftEye = new THREE.Mesh(eyeGeo, relicMat);
    leftEye.position.set(-sep, yPos, zPos);
    leftEye.scale.set(1.5, 0.7, 0.8);

    const rightEye = new THREE.Mesh(eyeGeo, relicMat);
    rightEye.position.set(sep, yPos, zPos);
    rightEye.scale.set(1.5, 0.7, 0.8);

    parentGroup.add(leftEye, rightEye);
}

function createSculptedPedestal(mainMat, trimMat) {
    const pedGroup = new THREE.Group();
    // Lathe profile for a realistic classical molded chess pedestal
    const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.41, 0.0),
        new THREE.Vector2(0.41, 0.04),
        new THREE.Vector2(0.37, 0.06),
        new THREE.Vector2(0.39, 0.09),
        new THREE.Vector2(0.34, 0.13),
        new THREE.Vector2(0.35, 0.16),
        new THREE.Vector2(0.0, 0.16)
    ];
    const latheGeo = new THREE.LatheGeometry(pts, 28);
    const baseMesh = new THREE.Mesh(latheGeo, mainMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    pedGroup.add(baseMesh);

    // Filigree Bronze/Gold Molding Ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.016, 10, 28), trimMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.14;
    pedGroup.add(ring);

    return pedGroup;
}

export function createRealisticSculptedPiece(type, color, materials) {
    const root = new THREE.Group();
    const isWhite = color === 'w';
    const stoneMat = isWhite ? materials.whiteMarbleMat : materials.blackObsidianMat;
    const trimMat = isWhite ? materials.antiqueGoldMat : materials.crimsonBronzeMat;
    const steelMat = isWhite ? materials.forgedSteelMat : materials.darkDamascusMat;
    const tuskMat = isWhite ? materials.ivoryTuskMat : materials.darkHornMat;
    const relicMat = isWhite ? materials.whiteRelicMat : materials.blackRelicMat;

    const charRig = new THREE.Group();
    root.add(charRig);

    // 1. Classical Sculpted Stone Pedestal
    const pedestal = createSculptedPedestal(stoneMat, trimMat);
    charRig.add(pedestal);

    // Articulated sub-groups for procedural animation
    const bodyGroup = new THREE.Group();
    const headGroup = new THREE.Group();
    const weaponGroup = new THREE.Group();
    const extraLimbs = {};

    charRig.add(bodyGroup);
    bodyGroup.add(headGroup);
    bodyGroup.add(weaponGroup);

    if (type === 'r') {
        // =========================================================================
        // ROOK: IMPERIAL WAR ELEPHANT (Realistic Anatomical Gaja & Gothic Howdah)
        // =========================================================================
        extraLimbs.legs = [];
        const legCoords = [
            [-0.17, 0.16, 0.18], [0.17, 0.16, 0.18],
            [-0.17, 0.16, -0.18], [0.17, 0.16, -0.18]
        ];
        legCoords.forEach(([lx, ly, lz]) => {
            const legGroup = new THREE.Group();
            legGroup.position.set(lx, ly, lz);

            // Upper muscular thigh/shoulder
            const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.22, 14), stoneMat);
            upperLeg.position.y = 0.22;
            upperLeg.castShadow = true;

            // Knee joint & lower pillar leg
            const knee = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 12), stoneMat);
            knee.position.y = 0.12;
            const lowerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.16, 14), stoneMat);
            lowerLeg.position.y = 0.06;

            // Armored Greave & Sculpted Toes
            const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.10, 0.12, 12, 1, true, -0.8, 1.6), trimMat);
            greave.position.y = 0.08;
            for (let t = -1; t <= 1; t++) {
                const toe = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), trimMat);
                toe.position.set(t * 0.035, 0.015, 0.085);
                legGroup.add(toe);
            }

            legGroup.add(upperLeg, knee, lowerLeg, greave);
            bodyGroup.add(legGroup);
            extraLimbs.legs.push(legGroup);
        });

        // Multi-segment Anatomical Elephant Torso (Ribcage, Muscular Shoulders, Haunches)
        const ribcage = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 18), stoneMat);
        ribcage.scale.set(1.05, 0.92, 1.38);
        ribcage.position.set(0, 0.50, 0.0);
        ribcage.castShadow = true;
        bodyGroup.add(ribcage);

        const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), stoneMat);
        shoulders.scale.set(1.12, 1.0, 0.95);
        shoulders.position.set(0, 0.54, 0.15);
        bodyGroup.add(shoulders);

        const haunches = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), stoneMat);
        haunches.scale.set(1.0, 0.95, 1.0);
        haunches.position.set(0, 0.49, -0.20);
        bodyGroup.add(haunches);

        // Ornate Caparison War-Blanket & Binding Chains
        const caparison = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.44), trimMat);
        caparison.position.set(0, 0.50, -0.01);
        caparison.castShadow = true;
        bodyGroup.add(caparison);

        const sideReliefL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.36), stoneMat);
        sideReliefL.position.set(-0.29, 0.48, -0.01);
        const sideReliefR = sideReliefL.clone();
        sideReliefR.position.x = 0.29;
        bodyGroup.add(sideReliefL, sideReliefR);

        // Gothic Stone Howdah / Rook Watchtower strapped to back
        const howdahBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.42), trimMat);
        howdahBase.position.set(0, 0.72, -0.04);
        bodyGroup.add(howdahBase);

        const towerPts = [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.22, 0.0),
            new THREE.Vector2(0.19, 0.12),
            new THREE.Vector2(0.18, 0.34),
            new THREE.Vector2(0.23, 0.40),
            new THREE.Vector2(0.23, 0.46),
            new THREE.Vector2(0.0, 0.46)
        ];
        const towerMesh = new THREE.Mesh(new THREE.LatheGeometry(towerPts, 8), stoneMat);
        towerMesh.position.set(0, 0.76, -0.04);
        towerMesh.castShadow = true;
        bodyGroup.add(towerMesh);

        // Gothic Battlement Crenellations & Narrow Arrow Slits
        for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.09, 0.075), stoneMat);
            merlon.position.set(Math.cos(ang) * 0.19, 1.25, -0.04 + Math.sin(ang) * 0.19);
            const cap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.02, 0.085), trimMat);
            cap.position.set(Math.cos(ang) * 0.19, 1.30, -0.04 + Math.sin(ang) * 0.19);
            bodyGroup.add(merlon, cap);
        }

        // Realistic Elephant Head (Temporal Ridges, Brow, Deep-Set Eyes, Armored Chanfron)
        headGroup.position.set(0, 0.60, 0.32);
        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 18), stoneMat);
        cranium.scale.set(1.05, 1.12, 0.95);
        cranium.castShadow = true;
        headGroup.add(cranium);

        // Dual Temporal Domes (Anatomical Asian/War Elephant skull)
        const domeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), stoneMat);
        domeL.position.set(-0.08, 0.12, 0.02);
        const domeR = domeL.clone();
        domeR.position.x = 0.08;
        headGroup.add(domeL, domeR);

        // Steel/Gold War Chanfron Face-Plate with Center Spike
        const chanfron = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 5), trimMat);
        chanfron.rotation.x = Math.PI / 2.2;
        chanfron.position.set(0, 0.06, 0.15);
        const headSpike = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 8), steelMat);
        headSpike.rotation.x = Math.PI / 2;
        headSpike.position.set(0, 0.08, 0.24);
        headGroup.add(chanfron, headSpike);

        // Deep-set glowing eyes on the sides of the head
        addShadowedVisorEyes(headGroup, relicMat, 0.02, 0.15, 0.14);

        // Realistic Sculpted Elephant Ears (Multi-lobed polygonal fan)
        extraLimbs.ears = [];
        [-1, 1].forEach(dir => {
            const earPivot = new THREE.Group();
            earPivot.position.set(dir * 0.18, 0.04, -0.02);
            const earPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.025, 12), stoneMat);
            earPlate.rotation.x = Math.PI / 2;
            earPlate.scale.set(0.85, 1.25, 1);
            earPlate.position.set(dir * 0.10, -0.03, 0);

            const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 6, 12, Math.PI), trimMat);
            earRim.position.set(dir * 0.10, -0.03, 0);
            earRim.rotation.z = dir === 1 ? -Math.PI / 2 : Math.PI / 2;

            earPivot.add(earPlate, earRim);
            earPivot.rotation.y = dir * 0.38;
            headGroup.add(earPivot);
            extraLimbs.ears.push(earPivot);
        });

        // Long Curved Ivory/Horn Tusks with Banded War-Rings
        [-1, 1].forEach(dir => {
            const tuskGroup = new THREE.Group();
            tuskGroup.position.set(dir * 0.11, -0.08, 0.14);

            // 3-segment curved tusk
            const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.18, 10), tuskMat);
            seg1.rotation.x = Math.PI / 2.5;
            seg1.position.set(0, -0.04, 0.08);

            const seg2 = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.22, 10), tuskMat);
            seg2.rotation.x = Math.PI / 3.4;
            seg2.position.set(dir * 0.02, 0.0, 0.24);

            const band = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 12), trimMat);
            band.position.set(0, -0.03, 0.14);

            tuskGroup.add(seg1, seg2, band);
            headGroup.add(tuskGroup);
        });

        // 6-Segment Smoothly Curving Muscular Trunk with Spiked War-Cuff
        weaponGroup.position.set(0, 0.56, 0.46);
        const trunkSegments = [];
        const segRadii = [0.072, 0.064, 0.056, 0.048, 0.042, 0.035];
        let prevParent = weaponGroup;
        for (let s = 0; s < 6; s++) {
            const segPivot = new THREE.Group();
            segPivot.position.set(0, s === 0 ? 0 : -0.075, s === 0 ? 0 : 0.015);
            const rTop = segRadii[s];
            const rBot = segRadii[s + 1] || 0.030;
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 0.09, 12), stoneMat);
            cyl.position.y = -0.045;
            cyl.castShadow = true;
            segPivot.add(cyl);

            // Armored war-cuff on lower trunk
            if (s === 2 || s === 4) {
                const cuff = new THREE.Mesh(new THREE.TorusGeometry(rTop + 0.004, 0.01, 6, 12), trimMat);
                cuff.rotation.x = Math.PI / 2;
                cuff.position.y = -0.04;
                segPivot.add(cuff);
            }
            segPivot.rotation.x = s < 3 ? -0.18 : 0.28;
            prevParent.add(segPivot);
            trunkSegments.push(segPivot);
            prevParent = segPivot;
        }
        extraLimbs.trunkSegments = trunkSegments;
        extraLimbs.trunk = weaponGroup;

    } else if (type === 'n') {
        // =========================================================================
        // KNIGHT: ARMORED DESTRIER WARHORSE & MOUNTED GOTHIC CAVALIER
        // =========================================================================
        // 4 Articulated Equine Legs (Rear legs anchored, forelegs poised in heroic battle stance)
        extraLimbs.legs = [];
        const horseLegs = [
            { x: -0.12, y: 0.16, z: -0.16, rear: true },
            { x: 0.12, y: 0.16, z: -0.16, rear: true },
            { x: -0.12, y: 0.22, z: 0.18, rear: false },
            { x: 0.12, y: 0.22, z: 0.18, rear: false }
        ];
        horseLegs.forEach((hl, idx) => {
            const lGroup = new THREE.Group();
            lGroup.position.set(hl.x, hl.y, hl.z);
            const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.042, 0.22, 10), stoneMat);
            thigh.position.y = 0.14;
            thigh.rotation.x = hl.rear ? 0.22 : -0.35;

            const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.18, 10), stoneMat);
            cannon.position.set(0, 0.02, hl.rear ? -0.03 : 0.05);
            cannon.rotation.x = hl.rear ? -0.15 : 0.45;

            const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.05, 10), trimMat);
            hoof.position.set(0, -0.06, hl.rear ? -0.02 : 0.08);

            lGroup.add(thigh, cannon, hoof);
            bodyGroup.add(lGroup);
            extraLimbs.legs.push(lGroup);
        });

        // Muscular Equine Barrel, Chest & Crupper Barding Armor
        const horseBarrel = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 16), stoneMat);
        horseBarrel.scale.set(0.92, 0.95, 1.55);
        horseBarrel.position.set(0, 0.46, -0.02);
        horseBarrel.rotation.x = -0.18;
        horseBarrel.castShadow = true;
        bodyGroup.add(horseBarrel);

        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), stoneMat);
        chest.scale.set(1.02, 1.08, 0.95);
        chest.position.set(0, 0.52, 0.16);
        bodyGroup.add(chest);

        // Fluted Barding Peytral (Chest Armor) & Crupper
        const peytral = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.22, 12, 1, true, -Math.PI / 2, Math.PI), trimMat);
        peytral.position.set(0, 0.50, 0.17);
        bodyGroup.add(peytral);

        // Flowing Sculpted Tail
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.36, 10), stoneMat);
        tail.position.set(0, 0.36, -0.34);
        tail.rotation.x = 2.65;
        bodyGroup.add(tail);

        // Arched Muscular Equine Neck, Braided Mane & Armored Destrier Head
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 0.36, 14), stoneMat);
        neck.position.set(0, 0.72, 0.20);
        neck.rotation.x = 0.42;
        neck.castShadow = true;
        bodyGroup.add(neck);

        // Crinet (Articulated Neck Armor Plates)
        for (let c = 0; c < 4; c++) {
            const plate = new THREE.Mesh(new THREE.TorusGeometry(0.11 - c * 0.006, 0.015, 6, 12, Math.PI), trimMat);
            plate.position.set(0, 0.62 + c * 0.065, 0.16 + c * 0.025);
            plate.rotation.x = 1.2;
            bodyGroup.add(plate);
        }

        headGroup.position.set(0, 0.88, 0.28);
        const horseSkull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), stoneMat);
        const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 0.26, 12), stoneMat);
        muzzle.rotation.x = Math.PI / 2.6;
        muzzle.position.set(0, -0.05, 0.12);

        // Steel Chanfron Faceplate
        const horseChanfron = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.03), trimMat);
        horseChanfron.rotation.x = -0.68;
        horseChanfron.position.set(0, 0.01, 0.13);

        // Alert Pricked Equine Ears
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.10, 8), stoneMat);
        earL.position.set(-0.055, 0.12, -0.02);
        earL.rotation.x = 0.2;
        const earR = earL.clone();
        earR.position.x = 0.055;

        headGroup.add(horseSkull, muzzle, horseChanfron, earL, earR);
        addShadowedVisorEyes(headGroup, relicMat, 0.01, 0.09, 0.075);

        // Mounted Plate-Armored Cavalier Rider in High Saddle
        const riderGroup = new THREE.Group();
        riderGroup.position.set(0, 0.62, -0.04);

        const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.28, 12), steelMat);
        cuirass.position.y = 0.18;
        cuirass.castShadow = true;

        const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), trimMat);
        pauldronL.position.set(-0.14, 0.28, 0);
        const pauldronR = pauldronL.clone();
        pauldronR.position.x = 0.14;

        // Cavalier Sallet/Armet Helmet with Pointed Bevor Visor
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 14), steelMat);
        helm.position.set(0, 0.39, 0);
        const visor = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.12, 6), trimMat);
        visor.rotation.x = Math.PI / 2;
        visor.position.set(0, 0.38, 0.07);

        // Flowing Plume Crest
        const plume = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 8), stoneMat);
        plume.position.set(0, 0.48, -0.06);
        plume.rotation.x = -0.65;

        // Left Arm Heater Shield
        const heaterShield = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.02, 0.28, 4), trimMat);
        heaterShield.scale.set(1.0, 1.0, 0.25);
        heaterShield.position.set(-0.18, 0.18, 0.08);
        heaterShield.rotation.y = -0.4;

        riderGroup.add(cuirass, pauldronL, pauldronR, helm, visor, plume, heaterShield);
        bodyGroup.add(riderGroup);

        // Right Arm Couched Heavy Tournament War-Lance with Vamplate
        weaponGroup.position.set(0.18, 0.78, 0.06);
        const vamplate = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.12, 12), trimMat);
        vamplate.rotation.x = Math.PI / 2;
        vamplate.position.z = 0.10;

        const lanceShaft = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.88, 12), steelMat);
        lanceShaft.rotation.x = Math.PI / 2.15;
        lanceShaft.position.set(0, 0.04, 0.46);
        lanceShaft.castShadow = true;

        weaponGroup.add(vamplate, lanceShaft);

    } else if (type === 'b') {
        // =========================================================================
        // BISHOP: HIGH CATHEDRAL INQUISITOR / ARCH-PRELATE (8-Head Canon)
        // =========================================================================
        // Sculpted Flowing Liturgical Cassock & Fluted Folds (Lathe Profile)
        const robePts = [
            new THREE.Vector2(0.0, 0.16),
            new THREE.Vector2(0.31, 0.16),
            new THREE.Vector2(0.26, 0.38),
            new THREE.Vector2(0.21, 0.65),
            new THREE.Vector2(0.16, 0.88),
            new THREE.Vector2(0.20, 1.02),
            new THREE.Vector2(0.0, 1.02)
        ];
        const robeMesh = new THREE.Mesh(new THREE.LatheGeometry(robePts, 20), stoneMat);
        robeMesh.castShadow = true;
        robeMesh.receiveShadow = true;
        bodyGroup.add(robeMesh);

        // Vertical Sculpted Drapery Flutes
        for (let f = 0; f < 8; f++) {
            const ang = (f * Math.PI) / 4;
            const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.72, 8), stoneMat);
            fold.position.set(Math.cos(ang) * 0.21, 0.52, Math.sin(ang) * 0.21);
            fold.rotation.z = Math.cos(ang) * 0.12;
            fold.rotation.x = -Math.sin(ang) * 0.12;
            bodyGroup.add(fold);
        }

        // Embroidered Gold/Bronze Stole & Mantilla Shoulder Cape
        const mantilla = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 0.24, 16), trimMat);
        mantilla.position.y = 0.94;
        const stoleL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.02), trimMat);
        stoleL.position.set(-0.065, 0.62, 0.19);
        stoleL.rotation.x = -0.14;
        const stoleR = stoleL.clone();
        stoleR.position.x = 0.065;
        bodyGroup.add(mantilla, stoleL, stoleR);

        // Inquisitor Head, Sculpted Beard, Shadowed Hood & High Gothic Mitre
        headGroup.position.set(0, 1.12, 0);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), stoneMat);
        head.scale.set(0.92, 1.12, 0.98);
        const beard = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 10), stoneMat);
        beard.rotation.x = Math.PI;
        beard.position.set(0, -0.09, 0.04);

        // Split-Peak Gothic Mitre Hat with Gold Filigree
        const mitreBand = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.11, 0.06, 16), trimMat);
        mitreBand.position.y = 0.06;
        const mitreFront = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), stoneMat);
        mitreFront.position.set(0, 0.21, 0.02);
        mitreFront.rotation.y = Math.PI / 4;
        const mitreCross = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.02), trimMat);
        mitreCross.position.set(0, 0.20, 0.08);

        headGroup.add(head, beard, mitreBand, mitreFront, mitreCross);
        addShadowedVisorEyes(headGroup, relicMat, 0.0, 0.092, 0.036);

        // Left Hand: Swinging Incense Censer on Chain
        const censerGroup = new THREE.Group();
        censerGroup.position.set(-0.22, 0.86, 0.12);
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 6), steelMat);
        chain.position.y = -0.13;
        const thurible = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 1), trimMat);
        thurible.position.y = -0.28;
        const emberCore = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), relicMat);
        emberCore.position.y = -0.28;
        censerGroup.add(chain, thurible, emberCore);
        bodyGroup.add(censerGroup);
        extraLimbs.censer = censerGroup;

        // Right Hand: Ornate Gothic Shepherd's Crosier Staff with Floating Relic
        weaponGroup.position.set(0.22, 0.68, 0.10);
        const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.018, 1.18, 10), steelMat);
        staffShaft.position.y = 0.05;
        staffShaft.castShadow = true;

        const crook = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 10, 24, Math.PI * 1.65), trimMat);
        crook.position.set(0, 0.72, 0.02);
        crook.rotation.y = Math.PI / 2;

        const relicCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), relicMat);
        relicCrystal.position.set(0, 0.72, 0.02);

        weaponGroup.add(staffShaft, crook, relicCrystal);
        extraLimbs.relicCrystal = relicCrystal;

    } else if (type === 'q') {
        // =========================================================================
        // QUEEN: GOTHIC BATTLE-EMPRESS (Fluted Cuirass, Sculpted Cloak, Longsword & Orb)
        // =========================================================================
        // Flowing Sculpted Stone Gown & Armored Tassets (Tall Slender Proportions)
        const skirtPts = [
            new THREE.Vector2(0.0, 0.16),
            new THREE.Vector2(0.33, 0.16),
            new THREE.Vector2(0.27, 0.42),
            new THREE.Vector2(0.19, 0.70),
            new THREE.Vector2(0.13, 0.84),
            new THREE.Vector2(0.18, 1.06),
            new THREE.Vector2(0.0, 1.06)
        ];
        const gownMesh = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 24), stoneMat);
        gownMesh.castShadow = true;
        gownMesh.receiveShadow = true;
        bodyGroup.add(gownMesh);

        // Fluted Gothic Plate Cuirass & Gorget
        const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.28, 16), trimMat);
        cuirass.position.y = 0.94;
        cuirass.castShadow = true;
        bodyGroup.add(cuirass);

        // Sweeping High-Collared Imperial Mantle Cloak
        const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.34, 0.88, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9), stoneMat);
        cloak.position.set(0, 0.62, -0.02);
        cloak.castShadow = true;
        bodyGroup.add(cloak);

        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.15, 0.16, 14, 1, true, Math.PI * 0.6, Math.PI * 0.8), trimMat);
        collar.position.set(0, 1.12, -0.03);
        bodyGroup.add(collar);

        // Sculpted Empress Head & Intricate Spiked Imperial Crown
        headGroup.position.set(0, 1.20, 0);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.102, 18, 18), stoneMat);
        head.scale.set(0.92, 1.12, 0.96);
        headGroup.add(head);

        const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 8, 20), trimMat);
        crownRing.rotation.x = Math.PI / 2;
        crownRing.position.y = 0.08;
        headGroup.add(crownRing);

        for (let s = 0; s < 8; s++) {
            const ang = (s * Math.PI) / 4;
            const spikeH = s % 2 === 0 ? 0.14 : 0.09;
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.016, spikeH, 6), trimMat);
            spike.position.set(Math.cos(ang) * 0.095, 0.08 + spikeH / 2, Math.sin(ang) * 0.095);
            headGroup.add(spike);
        }
        addShadowedVisorEyes(headGroup, relicMat, 0.005, 0.09, 0.035);

        // Left Hand: Levitating Sovereign Orb & Scepter
        const orbGroup = new THREE.Group();
        orbGroup.position.set(-0.24, 0.96, 0.14);
        const orbCore = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), relicMat);
        const orbCage1 = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.008, 8, 20), trimMat);
        const orbCage2 = orbCage1.clone();
        orbCage2.rotation.y = Math.PI / 2;
        orbGroup.add(orbCore, orbCage1, orbCage2);
        bodyGroup.add(orbGroup);
        extraLimbs.orbGroup = orbGroup;

        // Right Hand: Ornate Flamberge / Gothic Longsword
        weaponGroup.position.set(0.23, 0.88, 0.12);
        const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), trimMat);
        pommel.position.y = -0.14;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 8), stoneMat);
        grip.position.y = -0.06;
        const crossguard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.03), trimMat);
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.76, 4), steelMat);
        blade.scale.set(1.0, 1.0, 0.25);
        blade.position.y = 0.38;
        blade.castShadow = true;

        weaponGroup.add(pommel, grip, crossguard, blade);
        weaponGroup.rotation.x = 0.35;
        weaponGroup.rotation.z = -0.15;

    } else if (type === 'k') {
        // =========================================================================
        // KING: HIGH SOVEREIGN MONARCH (Broad Gothic Plate, Mantle & Greatsword)
        // =========================================================================
        // Imposing Armored Greaves, Tassets & Broad Cuirass
        const lowerArmor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.31, 0.56, 18), stoneMat);
        lowerArmor.position.y = 0.44;
        lowerArmor.castShadow = true;
        bodyGroup.add(lowerArmor);

        const breastplate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 16), steelMat);
        breastplate.position.y = 0.88;
        breastplate.castShadow = true;
        bodyGroup.add(breastplate);

        // Heavy Layered Pauldrons & Fur-Trimmed Sovereign Mantle
        const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.37, 0.96, 18, 1, true, Math.PI * 0.45, Math.PI * 1.1), stoneMat);
        mantle.position.set(0, 0.64, -0.03);
        mantle.castShadow = true;
        bodyGroup.add(mantle);

        [-1, 1].forEach(dir => {
            const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), trimMat);
            pauldron.scale.set(1.15, 0.85, 1.0);
            pauldron.position.set(dir * 0.24, 1.06, 0.0);
            bodyGroup.add(pauldron);
        });

        // Sovereign Bearded Visage & Towering Cross-Arched Imperial Crown
        headGroup.position.set(0, 1.24, 0);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 16), stoneMat);
        const royalBeard = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.20, 10), stoneMat);
        royalBeard.rotation.x = Math.PI;
        royalBeard.position.set(0, -0.09, 0.045);

        const crownCirclet = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.115, 0.10, 16), trimMat);
        crownCirclet.position.y = 0.09;
        const crownArch1 = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 8, 16, Math.PI), trimMat);
        crownArch1.position.y = 0.13;
        const crownArch2 = crownArch1.clone();
        crownArch2.rotation.y = Math.PI / 2;

        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.032), trimMat);
        crossV.position.y = 0.30;
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.032), trimMat);
        crossH.position.y = 0.31;

        headGroup.add(head, royalBeard, crownCirclet, crownArch1, crownArch2, crossV, crossH);
        addShadowedVisorEyes(headGroup, relicMat, 0.005, 0.102, 0.04);

        // Colossal Two-Handed Broadsword (Resting point-down on pedestal; lifts to cleave!)
        weaponGroup.position.set(0, 0.88, 0.25);
        const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), trimMat);
        pommel.position.y = 0.18;
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10), stoneMat);
        grip.position.y = 0.05;
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.045), trimMat);
        guard.position.y = -0.05;

        // Gauntleted Hands Clasped on Broadsword Hilt
        const gauntlets = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), trimMat);
        gauntlets.position.y = 0.04;

        const greatBlade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.68, 0.022), steelMat);
        greatBlade.position.y = -0.39;
        greatBlade.castShadow = true;

        const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.56, 0.026), trimMat);
        fuller.position.y = -0.36;

        weaponGroup.add(pommel, grip, guard, gauntlets, greatBlade, fuller);

    } else if (type === 'p') {
        // =========================================================================
        // PAWN: HEAVY INFANTRY HALBERDIER / CATHEDRAL GUARD (Realistic Foot Soldier)
        // =========================================================================
        // Armored Greaves & Surcoat
        const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.34, 14), stoneMat);
        legs.position.y = 0.33;
        legs.castShadow = true;
        bodyGroup.add(legs);

        // Steel Breastplate & Chainmail Fauld
        const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.135, 0.28, 14), steelMat);
        cuirass.position.y = 0.60;
        cuirass.castShadow = true;
        bodyGroup.add(cuirass);

        const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), trimMat);
        pauldronL.position.set(-0.17, 0.70, 0);
        const pauldronR = pauldronL.clone();
        pauldronR.position.x = 0.17;
        bodyGroup.add(pauldronL, pauldronR);

        // Barbute / Sallet Infantry Helmet with T-Visor
        headGroup.position.set(0, 0.84, 0);
        const helm = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), steelMat);
        helm.scale.set(0.95, 1.12, 1.02);
        const helmCrest = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 0.18), trimMat);
        helmCrest.position.y = 0.09;
        headGroup.add(helm, helmCrest);
        addShadowedVisorEyes(headGroup, relicMat, 0.0, 0.096, 0.034);

        // Left Arm: Heavy Gothic Kite Shield with Heraldic Boss
        const shieldGroup = new THREE.Group();
        shieldGroup.position.set(-0.20, 0.54, 0.13);
        shieldGroup.rotation.y = -0.28;

        const kiteShield = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.04, 0.44, 4), stoneMat);
        kiteShield.scale.set(1.0, 1.0, 0.22);
        kiteShield.castShadow = true;

        const shieldRim = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.42, 0.025), trimMat);
        const shieldCross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), steelMat);
        shieldCross.position.set(0, 0.06, 0.015);

        shieldGroup.add(kiteShield, shieldRim, shieldCross);
        bodyGroup.add(shieldGroup);
        extraLimbs.shield = shieldGroup;

        // Right Arm: Steel Halberd (Long Pole, Axe Blade, Back Spike & Spear Tip)
        weaponGroup.position.set(0.20, 0.56, 0.08);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.96, 8), stoneMat);
        pole.position.y = 0.12;
        pole.castShadow = true;

        const spearPoint = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.20, 6), steelMat);
        spearPoint.position.y = 0.66;

        const axeBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.018, 8, 1, false, 0, Math.PI), steelMat);
        axeBlade.rotation.z = Math.PI / 2;
        axeBlade.position.set(0, 0.48, 0.04);

        const backFluke = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.10, 6), trimMat);
        backFluke.rotation.x = -Math.PI / 2;
        backFluke.position.set(0, 0.48, -0.05);

        weaponGroup.add(pole, spearPoint, axeBlade, backFluke);
    }

    // Default Facing Direction: White faces North (-Z, Math.PI), Black faces South (+Z, 0)
    const defaultYaw = isWhite ? Math.PI : 0;
    charRig.rotation.y = defaultYaw;

    root.userData = {
        type,
        color,
        charRig,
        bodyGroup,
        headGroup,
        weaponGroup,
        extraLimbs,
        defaultYaw,
        phaseOffset: Math.random() * Math.PI * 2
    };
    return root;
}
