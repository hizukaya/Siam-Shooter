pb_poison_impact — Pixelbolt export

pb_poison_impact.png: transparent RGBA sprite sheet
pb_poison_impact.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_poison_impact.tres: Godot 4 SpriteFrames; it finds pb_poison_impact.png in its own folder, so keep the two together
pb_poison_impact.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_poison_impact.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_poison_impact.atlas.json');
player.play('impact');

Godot 4: copy pb_poison_impact.png and pb_poison_impact.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_poison_impact.tres and play("impact"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_poison_impact.css">
<span class="pf-pb_poison_impact pf-pb_poison_impact-impact"></span>

Phaser: in preload(), this.load.atlas('pb_poison_impact', 'pb_poison_impact.png', 'pb_poison_impact.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_poison_impact', 'impact-0');

Timing:
impact: 8 frames of 40 to 185 ms, 676 ms in all, plays once

Godot: pb_poison_impact.tres: the frame times of animation impact share no step of 9 ms or more, so Godot gets fractional frame durations, kept as 32-bit floats: each frame plays within a ten-millionth of its length. Frame times in multiples of 10 ms are exact.
