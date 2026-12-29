pb_lightning_strike — Pixelbolt export

pb_lightning_strike.png: transparent RGBA sprite sheet
pb_lightning_strike.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_lightning_strike.tres: Godot 4 SpriteFrames; it finds pb_lightning_strike.png in its own folder, so keep the two together
pb_lightning_strike.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_lightning_strike.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_lightning_strike.atlas.json');
player.play('lightning-strike');

Godot 4: copy pb_lightning_strike.png and pb_lightning_strike.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_lightning_strike.tres and play("lightning-strike"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_lightning_strike.css">
<span class="pf-pb_lightning_strike pf-pb_lightning_strike-lightning-strike"></span>

Phaser: in preload(), this.load.atlas('pb_lightning_strike', 'pb_lightning_strike.png', 'pb_lightning_strike.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_lightning_strike', 'lightning-strike-0');

Timing:
lightning-strike: 12 frames of 40 to 169 ms, 697 ms in all, plays once

Godot: pb_lightning_strike.tres: the frame times of animation lightning-strike share no step of 9 ms or more, so Godot gets fractional frame durations, kept as 32-bit floats: each frame plays within a ten-millionth of its length. Frame times in multiples of 10 ms are exact.
