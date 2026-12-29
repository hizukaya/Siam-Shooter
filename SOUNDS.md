# Audio Provenance — ปทุมโลหิต: ล่าอสูรสยาม (Blood Lotus: Siam)

## Current Runtime Audio
- **4-Bus WebAudio Engine** (`src/audio/soundManager.js` + `src/audio/thaiMusicSynth.js`):
  - Separate Master / BGM / SFX / UI gain routing with DynamicsCompressor + Algorithmic Hall Reverb
  - Automatic BGM ducking during temple bells, boss roars, comic reveals, and mission-clear fanfares
  - `>= 50ms` per-cue anti-fatigue cooldowns, `0.94–1.06` pitch variation, stereo panning, and persisted `localStorage` mute toggle
  - 10 adaptive looping Thai synth tracks (`menu`, `stage1`–`stage5`, `mrt`, `graveyard`, `spire`, `sewer`, `end`)
  - Combat WAV layers from bundled `Wav/*.wav`

## Verified SFXMint CC0-1.0 Catalog (Ready to Drop In When Rate Limit Resets)
SFXMint returned `HTTP 429` during automated bulk fetch on 2026-12-28. Verified live CC0-1.0 URLs discovered via SFXMint API:

### Looping BGM (`loop_only=true`)
- `ritual-chamber-night` — `https://sfxmint.com/dl/music/loop/ritual-chamber-night.wav` (Menu / Occult Temple)
- `crypt-heartbeat-night` — `https://sfxmint.com/dl/music/loop/crypt-heartbeat-night.wav` (116 BPM, loop_score 0.987)
- `laser-infiltration-beta` — `https://sfxmint.com/dl/music/loop/laser-infiltration-beta.wav` (120 BPM, loop_score 0.999)
- `shadow-pursuit-night` — `https://sfxmint.com/dl/music/loop/shadow-pursuit-night.wav` (140 BPM, loop_score 0.982)
- `dystopian-chase-beta` — `https://sfxmint.com/dl/music/loop/dystopian-chase-beta.wav` (140 BPM, loop_score 0.982)
- `crimson-katana-phase-one` — `https://sfxmint.com/dl/music/loop/crimson-katana-phase-one.wav` (155 BPM Anime Rock Taiko, loop_score 0.99)

### Curated CC0 SFX (`?trim=1` trimmed WAV)
- `fps-shooter` set: `https://sfxmint.com/sets/fps-shooter` (`impact-gunshot-08`, `shotgun-01`, `sniper-shot-01`, `automatic-gunfire-01`, `mechanical-reload-08`, `bullet-impact-01`, `hitmarker-01`, `impact-explosion-02`)
- `ui-crisp` set: `https://sfxmint.com/sets/ui-crisp` (`ready-click-05`, `short-ui-confirm-05`, `ready-success-05`, `short-ui-error-05`, `ready-chime-05`)
- Slash: `impact-sword-03` (`https://sfxmint.com/sounds/impact-sword-03`)
- Lightning: `lightning-strike-03` (`https://sfxmint.com/sounds/lightning-strike-03`)
- Temple Gong: `temple-bell-02` (`https://sfxmint.com/sounds/temple-bell-02`)
- Boss Roar: `horror-growl-13` (`https://sfxmint.com/sounds/horror-growl-13`)
- Dash Whoosh: `short-video-whoosh-01` (`https://sfxmint.com/sounds/short-video-whoosh-01`)
