/* global Tone */
/**
 * Procedural Web Audio / Tone.js sound effects engine for Wizard's Chess 3D.
 */

/***********************************************************************
 * 1. SOUND ENGINE (Weighty Stone Footsteps, Elephant Rumbling, Steel & Shatter)
 ***********************************************************************/
export class SoundManager {
    constructor() {
        this.enabled = true;
        this.initialized = false;
    }

    async init() {
        if (this.initialized) return;
        try {
            await Tone.start();
            this.stepSynth = new Tone.MembraneSynth({
                pitchDecay: 0.08,
                octaves: 2.5,
                envelope: { attack: 0.004, decay: 0.24, sustain: 0, release: 0.12 }
            }).toDestination();
            this.stepSynth.volume.value = -7;

            this.stompSynth = new Tone.MembraneSynth({
                pitchDecay: 0.12,
                octaves: 4.5,
                envelope: { attack: 0.002, decay: 0.65, sustain: 0.06, release: 0.45 }
            }).toDestination();
            this.stompSynth.volume.value = 0;

            this.steelClang = new Tone.MetalSynth({
                frequency: 240,
                envelope: { attack: 0.001, decay: 0.28, release: 0.15 },
                harmonicity: 5.1,
                modulationIndex: 24,
                resonance: 3200,
                octaves: 1.5
            }).toDestination();
            this.steelClang.volume.value = -10;

            this.shatterNoise = new Tone.NoiseSynth({
                noise: { type: 'brown' },
                envelope: { attack: 0.003, decay: 0.58, sustain: 0, release: 0.38 }
            }).toDestination();
            this.shatterNoise.volume.value = -2;

            this.chimeSynth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.015, decay: 0.6, sustain: 0.1, release: 1.1 }
            }).toDestination();
            this.chimeSynth.volume.value = -11;

            this.initialized = true;
        } catch (e) {
            console.warn("Audio init skipped:", e);
        }
    }

    playSelect() {
        if (!this.enabled || !this.initialized) return;
        this.chimeSynth.triggerAttackRelease(["D4", "A4"], "16n");
    }

    playMove(pieceType) {
        if (!this.enabled || !this.initialized) return;
        if (pieceType === 'r') {
            this.stompSynth.triggerAttackRelease("B0", "8n");
        } else if (pieceType === 'n') {
            this.stepSynth.triggerAttackRelease("E2", "16n");
            setTimeout(() => {
                if (this.enabled) this.stepSynth.triggerAttackRelease("C2", "16n");
            }, 120);
        } else {
            this.stepSynth.triggerAttackRelease("D2", "16n");
        }
    }

    playAttack(pieceType) {
        if (!this.enabled || !this.initialized) return;
        this.steelClang.triggerAttackRelease("16n");
        this.stompSynth.triggerAttackRelease("C1", "4n");
    }

    playShatter() {
        if (!this.enabled || !this.initialized) return;
        this.shatterNoise.triggerAttackRelease("4n");
        this.steelClang.triggerAttackRelease("8n");
    }

    playCheck() {
        if (!this.enabled || !this.initialized) return;
        this.chimeSynth.triggerAttackRelease(["A3", "E4", "C5"], "2n");
    }
}

export const soundFX = new SoundManager();
