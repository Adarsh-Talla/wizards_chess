# Wizard's Chess 3D — Gothic Sanctum

An interactive **3D WebGL chess game** set inside a torch-lit Gothic cathedral, featuring procedurally sculpted chess guardians, weighty battle animations, a **Minimax AI opponent**, **serverless WebRTC peer-to-peer multiplayer** (with optional Firebase cloud sync), and **procedural audio**. Built with zero build steps so it runs straight in the browser or on GitHub Pages.

## Features

- **3D Gothic Cathedral & Sculpted Guardians (`Three.js`):**
  - Procedural Carrara marble and volcanic obsidian PBR textures & bump maps (`js/textures.js`).
  - Flickering torchlights, moonlight rim lighting, and floating cathedral dust motes.
  - Custom sculpted 3D chess pieces (`js/pieces.js`): **Imperial War Elephant** (Rook), **Armored Destrier Cavalier** (Knight), **Cathedral Inquisitor** (Bishop), **Battle-Empress** (Queen), **Sovereign Monarch** (King), and **Halberdier Foot Guard** (Pawn).
  - Animated moves, shattering stone debris, dust puffs, shockwaves, and screen shake on captures.
- **Complete Chess Rules & Controls (`chess.js`):**
  - Legal move validation, castling, en passant, pawn promotion dialog, check/checkmate/stalemate detection, dual chess clocks with customizable time controls, and pause/reset support.
  - Crisp 3D board grid lines with `A–H` / `1–8` coordinates and last-move highlights.
  - Responsive camera framing with orbit drag, scroll zoom, multi-touch pinch-to-zoom, and camera angle presets.
- **Multiple Game Modes:**
  - **vs. Archmage AI (`js/ai.js`):** Shallow minimax search with material + center-control positional evaluation and capture ordering.
  - **Local 2-Player:** Pass-and-play on the same device with optional auto-flip camera.
  - **Online PvP (`PeerJS` + optional `Firebase`):** Create or join a room code (with `?room=XXXXXX` shareable link auto-join) for peer-to-peer WebRTC play and quick emotes.
- **Procedural Sound Engine (`Tone.js`):**
  - Synthesized stone footsteps, heavy capture impacts, steel clashes, and shatter effects (`js/sound.js`) — no external audio files needed.

## Project Structure

```text
wizards_chess/
├── index.html          # Semantic HTML shell, modals, HUD, and CDN imports
├── css/
│   └── styles.css      # Theme variables, animations, scrollbars, and UI styling
├── js/
│   ├── sound.js        # Tone.js procedural SoundManager
│   ├── textures.js     # Procedural marble, obsidian & coordinate canvas textures
│   ├── pieces.js       # 3D sculpted Gothic chess guardian factories
│   ├── ai.js           # Archmage Minimax AI & board evaluation
│   └── main.js         # Scene, cathedral, board, VFX, game loop, camera & multiplayer
├── .gitignore
├── LICENSE
└── README.md
```

## Running Locally

Because the app uses **ES modules (`type="module"`)**, serve the folder over HTTP instead of opening `index.html` directly via `file://`:

```bash
git clone https://github.com/Adarsh-Talla/wizards_chess.git
cd wizards_chess

# Using Python
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

> **Alternative:** You can also use `npx serve .` or VS Code's **Live Server** extension.

## Controls

| Action | Desktop | Mobile / Touch |
| :--- | :--- | :--- |
| Select / move piece | Left-click square | Tap square |
| Orbit camera | Click & drag empty area | One-finger drag |
| Zoom camera | Mouse wheel | Two-finger pinch |
| Game options & modes | Options drawer button | Options drawer button |

## Tech Stack

- **3D Rendering:** [Three.js (r128)](https://threejs.org/)
- **Chess Engine:** [chess.js (0.10.3)](https://github.com/jhlywa/chess.js)
- **Procedural Audio:** [Tone.js (14.8)](https://tonejs.github.io/)
- **Online Multiplayer:** [PeerJS (1.5)](https://peerjs.com/) + [Firebase](https://firebase.google.com/) (Auth & Firestore, optional)
- **Styling & Icons:** [Tailwind CSS](https://tailwindcss.com/), Google Fonts (`Cinzel`, `Inter`, `JetBrains Mono`), Material Symbols

## Deploying on GitHub Pages

1. Push the repository to GitHub (already done on `main`).
2. Go to **Settings → Pages** in the repository.
3. Under **Build and deployment**, select **Deploy from a branch** → `main` → `/ (root)` and save.
4. Your live 3D game will be available at `https://adarsh-talla.github.io/wizards_chess/`.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
