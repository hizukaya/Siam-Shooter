pb_fire_explosion — Pixelbolt export

pb_fire_explosion.png: transparent RGBA sprite sheet
pb_fire_explosion.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_fire_explosion.tres: Godot 4 SpriteFrames; it finds pb_fire_explosion.png in its own folder, so keep the two together
pb_fire_explosion.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_fire_explosion.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_fire_explosion.atlas.json');
player.play('fire-explosion');

Godot 4: copy pb_fire_explosion.png and pb_fire_explosion.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_fire_explosion.tres and play("fire-explosion"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_fire_explosion.css">
<span class="pf-pb_fire_explosion pf-pb_fire_explosion-fire-explosion"></span>

Phaser: in preload(), this.load.atlas('pb_fire_explosion', 'pb_fire_explosion.png', 'pb_fire_explosion.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_fire_explosion', 'fire-explosion-0');

Timing:
fire-explosion: 12 frames of 45 to 191 ms, 1131 ms in all, plays once

Godot: pb_fire_explosion.tres: the frame times of animation fire-explosion share no step of 9 ms or more, so Godot gets fractional frame durations, kept as 32-bit floats: each frame plays within a ten-millionth of its length. Frame times in multiples of 10 ms are exact.
