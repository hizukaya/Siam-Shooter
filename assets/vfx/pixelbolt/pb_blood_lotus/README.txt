pb_blood_lotus — Pixelbolt export

pb_blood_lotus.png: transparent RGBA sprite sheet
pb_blood_lotus.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_blood_lotus.tres: Godot 4 SpriteFrames; it finds pb_blood_lotus.png in its own folder, so keep the two together
pb_blood_lotus.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_blood_lotus.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_blood_lotus.atlas.json');
player.play('fire-explosion');

Godot 4: copy pb_blood_lotus.png and pb_blood_lotus.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_blood_lotus.tres and play("fire-explosion"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_blood_lotus.css">
<span class="pf-pb_blood_lotus pf-pb_blood_lotus-fire-explosion"></span>

Phaser: in preload(), this.load.atlas('pb_blood_lotus', 'pb_blood_lotus.png', 'pb_blood_lotus.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_blood_lotus', 'fire-explosion-0');

Timing:
fire-explosion: 12 frames of 45 to 191 ms, 1131 ms in all, plays once

Godot: pb_blood_lotus.tres: the frame times of animation fire-explosion share no step of 9 ms or more, so Godot gets fractional frame durations, kept as 32-bit floats: each frame plays within a ten-millionth of its length. Frame times in multiples of 10 ms are exact.
