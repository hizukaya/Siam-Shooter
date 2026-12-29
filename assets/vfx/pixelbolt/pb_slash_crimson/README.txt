pb_slash_crimson — Pixelbolt export

pb_slash_crimson.png: transparent RGBA sprite sheet
pb_slash_crimson.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_slash_crimson.tres: Godot 4 SpriteFrames; it finds pb_slash_crimson.png in its own folder, so keep the two together
pb_slash_crimson.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_slash_crimson.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_slash_crimson.atlas.json');
player.play('slash-hit');

Godot 4: copy pb_slash_crimson.png and pb_slash_crimson.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_slash_crimson.tres and play("slash-hit"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_slash_crimson.css">
<span class="pf-pb_slash_crimson pf-pb_slash_crimson-slash-hit"></span>

Phaser: in preload(), this.load.atlas('pb_slash_crimson', 'pb_slash_crimson.png', 'pb_slash_crimson.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_slash_crimson', 'slash-hit-0');

Timing:
slash-hit: 9 frames of 40 to 90 ms, 486 ms in all, plays once

Godot: pb_slash_crimson.tres: the frame times of animation slash-hit share no step of 9 ms or more, so Godot gets fractional frame durations, kept as 32-bit floats: each frame plays within a ten-millionth of its length. Frame times in multiples of 10 ms are exact.
