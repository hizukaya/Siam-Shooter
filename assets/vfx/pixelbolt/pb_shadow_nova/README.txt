pb_shadow_nova — Pixelbolt export

pb_shadow_nova.png: transparent RGBA sprite sheet
pb_shadow_nova.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_shadow_nova.tres: Godot 4 SpriteFrames; it finds pb_shadow_nova.png in its own folder, so keep the two together
pb_shadow_nova.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_shadow_nova.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_shadow_nova.atlas.json');
player.play('area');

Godot 4: copy pb_shadow_nova.png and pb_shadow_nova.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_shadow_nova.tres and play("area"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_shadow_nova.css">
<span class="pf-pb_shadow_nova pf-pb_shadow_nova-area"></span>

Phaser: in preload(), this.load.atlas('pb_shadow_nova', 'pb_shadow_nova.png', 'pb_shadow_nova.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_shadow_nova', 'area-0');

Timing:
area: 10 frames of 54 to 192 ms, 1201 ms in all, plays once

Godot: pb_shadow_nova.tres: the frame times of animation area share no step of 9 ms or more, so Godot gets fractional frame durations, kept as 32-bit floats: each frame plays within a ten-millionth of its length. Frame times in multiples of 10 ms are exact.
