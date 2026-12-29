pb_blood_aura — Pixelbolt export

pb_blood_aura.png: transparent RGBA sprite sheet
pb_blood_aura.atlas.json: TexturePacker-style frames, named animation sequences and Aseprite-style frame tags
pb_blood_aura.tres: Godot 4 SpriteFrames; it finds pb_blood_aura.png in its own folder, so keep the two together
pb_blood_aura.css: CSS classes with per-frame timing
frames/: individual PNGs
animations/: animated PNGs (APNG)
pb_blood_aura.pixel.json: editable source
player.js: dependency-free Canvas player
preview.html: open directly in a browser, or serve this folder

Canvas: import { SpritePlayer } from './player.js';
const player = await SpritePlayer.load(canvas, './pb_blood_aura.atlas.json');
player.play('buff');

Godot 4: copy pb_blood_aura.png and pb_blood_aura.tres into one folder of your project, give an AnimatedSprite2D the Sprite Frames pb_blood_aura.tres and play("buff"). Set the node's Texture Filter to Nearest for crisp pixels.

CSS: <link rel="stylesheet" href="pb_blood_aura.css">
<span class="pf-pb_blood_aura pf-pb_blood_aura-buff"></span>

Phaser: in preload(), this.load.atlas('pb_blood_aura', 'pb_blood_aura.png', 'pb_blood_aura.atlas.json');
In create(), this.add.sprite(0, 0, 'pb_blood_aura', 'buff-0');

Timing:
buff: 10 frames of 80 ms (12.5 fps)
