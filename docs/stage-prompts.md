# Blood Lotus: Siam v2.0 — Stage Floors & 2.5D Prop Prompts

**Stages Covered:** Stages 3 (`cursed_depot`), 4 (`ghost_market`), 5 (`blood_swamp`), 6 (`cyber_lab`), 7 (`cursed_bridge`), 8 (`blood_sanctum`) — completing all 8 campaign arenas alongside Stages 1–2  
**Style:** 2D Dark-Anime · Low-contrast muted tiles (`512×512` seamless downscaled from `1024×1024`) · `#FF00FF` Chroma Key 2.5D Prop Sheets (`16:9` → `extract_prop_pack.py` + Y-sort `depth = 10 + y * 0.01`)

---

## Global Rules & Negative Prompts

- **Chroma Key `#FF00FF`:** Avoid magenta/pink interior glows in props; use crimson, amber, gold, teal-cyan, or charcoal instead (or switch key to `#00FF00` for bright purple exhaust props).
- **Tile Readability:** Keep floor tiles low-contrast and matte without central craters/landmarks so red telegraphs, flashlights (`F`), and 150–200 monster swarms stay clear.

**Negative Prompt — Seamless Floors (`512×512`):**
```text
perspective tilt, isometric, 2.5D angle, strong central landmark, giant crater in center, hard directional shadow, bright highlights, white floor, high contrast clutter, characters, monsters, vehicles, floating objects, readable text, logos, numbers, grid lines, vignette, dark border frame, seams, photorealistic, 3D render, blurry
```

**Negative Prompt — 2.5D Props (`#FF00FF`):**
```text
photorealistic, 3D render, CGI, painterly soft blend, watercolor, ground shadow, cast shadow, floor patch, background scenery, gradient background, magenta rim light, pink glow, purple aura spilling into background, outer glow bleeding onto background, overlapping props, touching silhouettes, cropped edges, readable text, letters, numbers, watermark, signature, characters, people
```

---

## 1. Stage 3 — อู่รถสองแถวต้องสาป (`cursed_depot`)

### A. Oil-Stained Concrete Garage Floor (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, dark weathered Thai automotive depot concrete floor, aged cracked slate-grey cement with subtle oil stain blotches, fine grit, small hairline fissures, muted dark rusty dust traces in crevices, faint dark tire tread dust marks distributed evenly with no strong center landmark, subtle hand-inked stylized anime line texture, even flat ambient dark lighting, low-contrast muted dark mid-tones optimized for bright combat VFX readability, no perspective, no harsh cast shadows, no vignette, no borders, no text
```

### B. Damp Asphalt Apron (`1:1` Seamless Accent Tile)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, dark damp exterior asphalt apron outside an abandoned Thai songthaew garage, fine dark gravel grain, subtle faded expansion joints, damp dark charcoal sheen with tiny scattered dry leaves and faint dark soot smudges, muted low-contrast dark blue-grey palette, uniform flat overhead lighting, stylized subtle 2D anime ink grain, no strong central object, no hard shadows, no bright glare, no borders, no text
```

### C. 5-Prop 2.5D Sheet (`16:9` `#FF00FF` — Barrel, Tires, Bench, Spirit House, Garage Pillar)
```text
2D dark-anime 2.5D top-down 3/4 game prop asset sheet, 5 separate isolated props arranged cleanly in a single row with wide flat empty magenta gaps between every item, Thai cursed urban vehicle depot horror theme; item 1: rusted crimson-and-black steel explosive oil drum barrel stamped with faint weathered dark yellow hazard band and a tiny yellowed paper talisman glued to side; item 2: neat heavy stack of 3 worn dark rubber tires tied tightly with frayed red-and-white sacred cord (sai sin) and faint oil drips strictly on rubber; item 3: battered dark slate steel mechanic workbench cabinet holding antique wrench silhouette and crumpled occult yellow cloth strip; item 4: weathered haunted miniature Thai concrete spirit house (san phra phum) draped in torn black-yellow caution tape, dried dark marigold garlands, and dark crimson yantra tags; item 5: cracked reinforced concrete garage pillar stump wrapped with rusted iron straps, hanging black rubber cable coil, and tarnished small brass temple bell; consistent 35-to-45 degree overhead 2.5D tilt, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no floor patch, no pink glow, no readable text
```

### D. Engine Oil Spill Decal (`1:1` `#FF00FF`)
```text
2D dark-anime top-down game floor decal asset, single centered irregular organic engine oil spill puddle seen from strict 90-degree overhead view, glossy deep obsidian-black liquid pool with very subtle dark teal and muted amber iridescent film bands strictly inside the puddle boundary, generous empty margin around puddle edges, bold crisp thin dark ink contour, cel-shaded stylized sheen streaks, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no outer splatter outside main puddle, no pink tint, no text
```

---

## 2. Stage 4 — ตลาดน้ำวิญญาณ (`ghost_market`)

### A. Cursed Canal Water (`1:1` Seamless)
```text
2D dark-anime game water tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, dark murky haunted Thai floating market canal water at midnight, deep muted teal-indigo and charcoal-green abyssal tones, subtle stylized cel-shaded rippling currents and gentle concentric water rings spread evenly across the tile, occasional tiny floating dark shadow lotus leaves near edges without a strong central focal point, low-contrast muted values for bright cyan lightning VFX readability, flat even ambient lighting, no sky reflection glare, no boats, no borders, no vignette, no text
```

### B. Wet Mossy Raft / Pier Planks (`1:1` Seamless for `moving_raft`)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, aged wet dark teak wooden planks of a Thai floating market raft pier, horizontal parallel board slats with thin dark gaps, rusted tiny iron nail heads, subtle dark olive damp moss tucked along joints, muted deep warm brown-charcoal palette, subtle hand-drawn anime ink woodgrain, uniform flat lighting with zero harsh cast shadows, low-contrast matte damp surface optimized for combat legibility, no central emblem, no borders, no text
```

### C. 5-Prop 2.5D Sheet (`16:9` `#FF00FF` — Market Stall, Lantern Pole, Sampan, Mooring Pilings, Offering Tray)
```text
2D dark-anime 2.5D top-down 3/4 game prop asset sheet, 5 separate isolated props arranged cleanly in a single row with wide flat empty magenta gaps between every item, Thai haunted midnight floating market theme; item 1: weathered wooden floating market stall canopy with rusted corrugated tin roof, tattered dark teal-and-crimson cloth awning valance, dark wooden counter boxes underneath; item 2: crooked bamboo lantern pole rigged with 2 traditional dark crimson and warm amber Thai paper lanterns hanging on hemp cord (strictly warm red-amber glow contained inside paper, no pink spill); item 3: antique dark teak Thai wooden sampan rowboat angled 3/4 holding a small brass bowl, coiled frayed rope, and dark crimson lotus flower; item 4: tight cluster of 3 wet mossy bamboo canal mooring pilings bound together with thick damp rope and white-gold sacred cord (sai sin); item 5: weathered dark wooden floating offering crate topped with crimson blood-lotus petals, tarnished brass incense censer, and short melted amber beeswax candles; consistent 35-to-45 degree overhead 2.5D tilt, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no water ripple base, no pink or purple glow, no readable text
```

---

## 3. Stage 7 — สะพานพระรามต้องสาป (`cursed_bridge`)

### A. Rain-Slicked Bridge Asphalt (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, dark rain-slicked weathered asphalt highway deck of a Thai cable-stayed bridge at night, fine dark charcoal aggregate grain, subtle hairline expansion cracks, sparse damp sheen patches and very faint wind-streaked dark grit, muted low-contrast blue-charcoal palette so red boss laser telegraphs stand out sharply, even flat dark ambient lighting, subtle stylized 2D anime ink grain, no painted road arrows, no central landmarks, no cast shadows, no vignette, no borders, no text
```

### B. Concrete Walkway & Steel Expansion Grates (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, weathered dark concrete bridge sidewalk walkway bordered with rusted riveted steel expansion-joint grates, damp muted slate-grey stone slabs, subtle dark soot and rain streaks aligned neatly with repeating edges, tiny scattered dead leaves blown along seam crevices, low-contrast dark urban tones, flat uniform ambient lighting, crisp subtle 2D anime ink line texture, no perspective, no harsh shadows, no borders, no text
```

### C. 5-Prop 2.5D Sheet (`16:9` `#FF00FF` — Barrier, Cable Pylon, Bent Lamp, Guardrail, Yaksha Plinth)
```text
2D dark-anime 2.5D top-down 3/4 game prop asset sheet, 5 separate isolated props arranged cleanly in a single row with wide flat empty magenta gaps between every item, Thai cursed typhoon-swept cable-stayed bridge horror theme; item 1: heavy cracked concrete highway jersey barrier painted with faded yellow-black warning stripes and plastered with fluttering gold-and-crimson paper yantra talismans; item 2: massive cyber-occult steel bridge stay-cable anchor pylon base bolted into dark concrete, thick rusted braided steel tension cables curving upward cleanly, tattered amber-and-red prayer ribbons whipping sharply rightward in heavy wind; item 3: tall weathered dark steel highway streetlamp pole bent slightly by storm wind with a single dim warm-amber sodium lantern hood and coiled sacred white-gold cord tied around shaft; item 4: twisted dark iron bridge guardrail barricade segment tied with ragged crimson cloth seals and storm-worn danger markers; item 5: ancient cracked dark-granite guardian Yaksha stone plinth pedestal engraved with faint glowing muted-amber Khmer rune grooves and topped with a rusted bronze incense pot; consistent 35-to-45 degree overhead 2.5D tilt, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no floor patch, no wind dust cloud spilling onto background, no readable text
```

---

## Target Output Mapping

| `stage.key` | Floor Tiles (`512×512`) | Props / Decals (`extract_prop_pack.py`) |
| --- | --- | --- |
| `cursed_depot` (3) | `assets/stages/cursed_depot/` (`floor_depot_concrete_512.png`, `floor_depot_asphalt_512.png`) | `assets/props/cursed_depot/` (`decal_oil_spill.png`, `prop_depot_barrel.png`, `prop_depot_tires.png`, `prop_depot_bench.png`, `prop_depot_shrine.png`, `prop_depot_pillar.png`) |
| `ghost_market` (4) | `assets/stages/ghost_market/` (`floor_market_water_512.png`, `floor_market_planks_512.png`) | `assets/props/ghost_market/` (`prop_market_stall.png`, `prop_market_lantern.png`, `prop_market_boat.png`, `prop_market_pilings.png`, `prop_market_offering.png`) |
| `cursed_bridge` (7) | `assets/stages/cursed_bridge/` (`floor_bridge_asphalt_512.png`, `floor_bridge_grate_512.png`) | `assets/props/cursed_bridge/` (`prop_bridge_barrier.png`, `prop_bridge_pylon.png`, `prop_bridge_lamp.png`, `prop_bridge_rail.png`, `prop_bridge_plinth.png`) |
| `blood_swamp` (5) | `assets/stages/blood_swamp/` (`floor_swamp_mud_512.png`, `floor_swamp_water_512.png`) | `assets/props/blood_swamp/` (`prop_swamp_tree.png`, `prop_swamp_stele.png`, `prop_swamp_shackles.png`, `prop_swamp_urns.png`, `prop_swamp_basin.png`, `hazard_lotus_bud.png`, `hazard_lotus_prime.png`) |
| `cyber_lab` (6) | `assets/stages/cyber_lab/` (`floor_lab_plate_512.png`, `floor_lab_grate_512.png`) | `assets/props/cyber_lab/` (`prop_lab_pillar.png`, `prop_lab_server.png`, `prop_lab_console.png`, `prop_lab_laser_pylon.png`, `prop_lab_crate.png`, `hazard_biotank_intact.png`, `hazard_biotank_broken.png`) |
| `blood_sanctum` (8) | `assets/stages/blood_sanctum/` (`floor_sanctum_obsidian_512.png`, `floor_sanctum_basalt_512.png`) | `assets/props/blood_sanctum/` (`prop_sanctum_pillar.png`, `prop_sanctum_brazier.png`, `prop_sanctum_gong.png`, `prop_sanctum_rail.png`, `prop_sanctum_pedestal.png`, `decal_yantra_sigil.png`, `decal_lotus_ring.png`) |

---

## 4. Stage 5 — บึงโลหิตสุริยคราส (`blood_swamp`)

*Keep crimson tones deep oxblood / dark crimson / antique gold so `#FF00FF` chroma extraction preserves clean edges.*

### A. Swamp Mud & Decayed Roots (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, dark haunted Thai blood-eclipse swamp mud bank, damp deep charcoal-brown silt cracked with muted fine fissures, scattered dark dead lotus roots and decayed ash flecks embedded evenly across surface, faint dark rusty-crimson damp moss patches kept low-contrast with no central landmark, subtle stylized hand-inked anime line texture, even flat dark ambient lighting optimized so glowing green poison mist and red attack telegraphs remain crystal clear, no perspective, no harsh shadows, no bright glare, no borders, no vignette, no text
```

### B. Stagnant Oxblood Swamp Water (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, shallow stagnant haunted swamp water at midnight, deep muted oxblood-charcoal and dark murky olive-brown abyssal water, subtle stylized cel-shaded rippling rings and tiny scattered dark shadowed duckweed clusters spaced evenly without a strong center focal point, low-contrast muted dark tones, flat uniform ambient lighting, no sky reflection glare, no blooming giant lotus in center, no perspective, no borders, no text
```

### C. 5-Prop 2.5D Sheet (`16:9` `#FF00FF` — Tree, Stele, Pret Shackles, Urns, Lotus Basin)
```text
2D dark-anime 2.5D top-down 3/4 game prop asset sheet, 5 separate isolated props arranged cleanly in a single row with wide flat empty magenta gaps between every item, Thai cursed blood-eclipse swamp horror theme; item 1: gnarled dead swamp mangrove tree stump twisted with dark dried blood-lotus roots, frayed yellowed paper yantra strips and faded dull-crimson cloth tied to limbs; item 2: cracked ancient weathered dark sandstone stele pillar leaning slightly, faint dry mossy Khmer rune grooves and dark bronze amulet ring draped over top; item 3: rotting dark wet wooden marsh pier piling wrapped tightly with thick rusted iron chains and broken antique bronze Pret shackles; item 4: grim cluster of cracked antique Thai dark terracotta ash burial urns with tarnished brass seals, scattered dry soot-stained wooden incense stubs and dark rope; item 5: mossy weathered dark granite Thai lotus offering basin dry-cracked and filled strictly inside rim with dark deep oxblood liquid and tiny dull-gold petals; consistent 35-to-45 degree overhead 2.5D tilt, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no mud base patch, no pink or purple glow, no readable text
```

### D. Explosive Blood Lotus Bulb (`16:9` `#FF00FF` — Closed Bud vs Primed Bulb)
```text
2D dark-anime 2.5D top-down 3/4 interactive hazard asset sheet, 2 cleanly isolated stages of a cursed Thai Blood Lotus bulb arranged side-by-side with a wide flat empty magenta gap between them; left asset: tightly closed dark-crimson and obsidian lotus flower bud sitting on small curled dark-olive lily pad collar, subtle dull-amber glowing fissure seams strictly inside petal cracks; right asset: dangerously swelling half-open blood-lotus bulb bulging with deep dark-red outer petals and crisp bright warm-orange-amber inner spore core ready to detonate; bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no water ripple around base, no pink or magenta glow spilling onto background, no text
```

---

## 5. Stage 6 — ห้องทดลองไบโอ-อาคม (`cyber_lab`)

### A. Gunmetal Plate & Khmer Yantra Inlays (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, underground cyber-occult laboratory heavy dark gunmetal steel floor plating, neat chamfered rectangular panel seams reinforced with tiny hex bolts, ultra-subtle recessed dull-bronze Khmer yantra geometric line inlays running cleanly into tile borders, faint dark oil-wear scuffs and muted tiny dark cyan-grey indicator dots tucked at corners, low-contrast dark slate palette keeping bright laser beams and boss shields unmistakably readable, flat uniform overhead lighting, stylized subtle 2D anime ink grain, no strong central emblem, no harsh cast shadows, no glare, no borders, no text
```

### B. Steel Grate & Fiber-Optic Catwalk (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, dark industrial cyber-occult lab maintenance catwalk deck, worn matte charcoal perforated diamond steel grates layered over shallow dark recessed floor cavities showing muted coiled copper conduits and dim dull-teal insulated fiber cables below, subtle dust wear in crevices, low-contrast dark blue-charcoal tones, uniform flat ambient lighting, crisp subtle 2D anime ink texture, no perspective, no harsh shadows, no bright reflections, no borders, no text
```

### C. 5-Prop 2.5D Sheet (`16:9` `#FF00FF` — Yantra Pillar, Server Rack, Ritual Console, Laser Emitter Pylon, Crate)
```text
2D dark-anime 2.5D top-down 3/4 game prop asset sheet, 5 separate isolated props arranged cleanly in a single row with wide flat empty magenta gaps between every item, Thai cyber-occult underground bio-laboratory theme; item 1: reinforced dark gunmetal octagonal support pillar engraved with dull-gold Khmer yantra seals, bound at base by thick black fiber-optic cable bundles and brass pressure clamps; item 2: tall matte-black industrial occult server rack cabinet plastered with crooked aged yellow paper talismans, small amber and cyan LED indicator pinpoints strictly inside housing; item 3: sleek dark-steel cybernetic ritual console workstation with cracked slanted glass monitor showing faint teal waveform lines, coiled brass takrut capacitor rods mounted on corners; item 4: compact waist-high dark titanium laser-gate emitter pylon stump featuring heavy hazard-striped yellow-black bumper base, rusted bronze cooling vents and circular dark lens shutter; item 5: riveted dark-slate steel hazardous containment crate strapped with red-gold sacred cord (sai sin) and antique brass padlock; consistent 35-to-45 degree overhead 2.5D tilt, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no floor patch, no pink glow, no readable text
```

### D. Bio-Tank (`16:9` `#FF00FF` — Intact vs Shattered)
```text
2D dark-anime 2.5D top-down 3/4 interactive destructible prop sheet, 2 cleanly isolated states of a Thai bio-occult specimen containment tank arranged side-by-side with a wide flat empty magenta gap between them; left asset: intact heavy cylindrical thick glass bio-tank capped top and bottom with dark gunmetal steel collars, engraved dull-gold Khmer yantra seal plates, brass valve pipes, filled with muted dark-teal and amber liquid containing an indistinct coiled dark silhouette shadow inside; right asset: shattered ruptured bio-tank frame with jagged broken cyan-tinted glass shards sticking from rim, bent brass pipes, cracked leaking dull-teal puddle contained tightly inside base ring, dark scorch marks on steel cap; bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no smoke or glow spilling onto background, no readable text
```

---

## 6. Stage 8 — วิหารบัวโลหิต (`blood_sanctum`)

### A. Obsidian Sanctum Marble (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, grand dark Thai occult sanctum floor made of cracked matte obsidian-black marble slabs, subtle hairline deep-charcoal fractures inlaid with very faint tarnished antique-gold and dried oxblood geometric border lines connecting smoothly across tile edges, sparse tiny ash specks, ultra-low-contrast dark slate-black palette engineered so bright red solar beams, gold safe quadrants, and bullet-hell petals stand out cleanly inside heavy eclipse darkness, even flat ambient lighting, stylized subtle 2D anime ink grain, no central lotus emblem, no mirror glare, no cast shadows, no borders, no text
```

### B. Basalt Temple Courtyard & Ash Petals (`1:1` Seamless)
```text
2D dark-anime game ground tile texture, strict flat orthographic 90-degree top-down overhead view, seamless tileable edge-to-edge repeating pattern, weathered ancient dark basalt courtyard flagstones inside a ruined royal Thai blood-eclipse temple, interlocking dark charcoal-grey rectangular stone blocks with worn dark recessed mortar joints, tiny scattered wilted dark-oxblood lotus petal fragments and muted grey ritual ash resting quietly in crevices, low-contrast muted dark value range, uniform flat overhead lighting, crisp subtle 2D anime ink texture, no perspective, no harsh cast shadows, no bright reflections, no vignette, no borders, no text
```

### C. 5-Prop 2.5D Sheet (`16:9` `#FF00FF` — Yantra Pillar, Brazier Lantern, Temple Gong, Kanok Wall, Pedestal)
```text
2D dark-anime 2.5D top-down 3/4 game prop asset sheet, 5 separate isolated props arranged cleanly in a single row with wide flat empty magenta gaps between every item, grand Thai dark-eclipse Blood Lotus temple sanctum theme; item 1: towering cracked obsidian-and-granite temple pillar base wrapped with tarnished antique-gold brass bands carved in Khmer yantra lines and draped in dark crimson weathered ritual banner strips; item 2: carved dark stone sanctum brazier lantern plinth holding an ornate bronze bowl with a compact warm amber-gold ritual fire core strictly contained inside the rim (light anchor prop, no wide glow spill); item 3: massive broken tarnished-bronze Thai temple gong frame mounted on charred teak posts tied with sacred white-gold sai sin cord and frayed dull-gold seals; item 4: low ornate dark-granite sanctum balustrade wall segment sculpted with classic Thai kanok flame carvings and dull crimson lotus relief chips; item 5: crumbling obsidian altar corner pedestal topped with a weathered antique brass incense censer, tiny gold melted candles and dark crimson folded lotus offering; consistent 35-to-45 degree overhead 2.5D tilt, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no floor patch, no pink or magenta glow, no readable text
```

### D. Sanctum Yantra Light Sigil & Phase-2 Blood Lotus Medallion (`16:9` `#FF00FF`)
```text
2D dark-anime strict flat 90-degree overhead top-down game floor decal sheet, 2 cleanly isolated circular occult ground symbols arranged side-by-side with a wide flat empty magenta gap between them; left asset: sacred Thai concentric circular yantra protection sigil crafted in crisp antique warm-gold geometric lines, fine starburst spokes and stylized abstract occult glyph rings (no readable real text); right asset: grand opening dark-crimson and obsidian mechanical Blood Lotus ritual floor medallion featuring layered sharp oxblood petals edged in tarnished gold wire trim fanning outward cleanly; crisp bold ink edges, even flat cel-shaded illumination with zero bloom fog extending outward, solid flat pure chroma magenta background #FF00FF, completely uniform unshaded background, no cast shadow, no pink glow, no readable text
```
