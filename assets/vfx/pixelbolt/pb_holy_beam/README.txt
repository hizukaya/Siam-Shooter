pb_holy_beam — Pixelbolt export

pb_holy_beam.png: transparent RGBA sprite sheet
pb_holy_beam.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_holy_beam.tres: Godot 4 SpriteFrames; it finds pb_holy_beam.png in its own folder, so keep the two together
pb_holy_beam.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_holy_beam.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_holy_beam.atlas.json');
player.play('projectile-0');

Godot 4: copy pb_holy_beam.png and pb_holy_beam.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_holy_beam.tres and play("projectile-0"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_holy_beam.css">
<span class="pf-pb_holy_beam pf-pb_holy_beam-projectile-0"></span>

Phaser: in preload(), this.load.atlas('pb_holy_beam', 'pb_holy_beam.png', 'pb_holy_beam.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_holy_beam', 'projectile-0-0');

Timing:
projectile-0: 8 frames of 60 ms (16.67 fps)
