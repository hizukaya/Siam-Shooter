# Blood Lotus: Siam v2.0 — Dark-Anime Bust Portrait Prompts

**Style:** 2D Dark-Anime Bust Portrait (*Hades*-style, bold black ink outlines, high-contrast cel shading)  
**Target Directory:** `assets/portraits/` (`512×512` transparent PNG, shoulders anchored flush to bottom edge)  
**UI Integration:** `src/data/storyScript.js` (`SPEAKERS` + `mood`) → `src/ui/uiDialogue.js` (`resolvePortraitSrc`)

---

## Layout, Facing & Chroma Key Rules

- **Facing Direction:** 4 playable heroes (`side: 'left'`) face **slightly right**; **Dr. Mekha** (`side: 'right'`) faces **slightly left**.
- **Two Modes:** Each character has a **3-expression `16:9` sheet** (left: `neutral`, center: `angry`, right: `hurt`) for face consistency and **3 individual `1:1` bust portraits**.
- **Chroma Key Note:** For **Maha Thera Khongkha** (gold-saffron) and **Chakraphon** (cyan trim), swap `solid flat pure chroma green background #00FF00` to `solid flat pure chroma magenta background #FF00FF` if green despill clips edges.

**Negative Prompt (All Characters):**

```text
photorealistic, 3D render, CGI, painterly soft blend, watercolor, background scenery, city, blood splatter wallpaper, gradient background, green rim light, outer glow spilling into background, text, labels, speech bubble, frame border, watermark, signature, extra limbs, distorted hands, cropped top of head, multiple characters overlapping
```

---

## 1. ผู้กองสยาม (Captain Siam) — `portrait_siam` · `side: 'left'` · `#f5b942`

**3-Expression Sheet (`16:9`):**
```text
2D dark-anime visual novel dialogue portrait sheet, 3 separate bust-up portraits arranged horizontally side-by-side with wide empty flat green gaps between them, Thai exorcist captain "Captain Siam" in his early 30s, sharp determined jawline, swept-back spiky dark black hair, faint scar across left eyebrow, wearing dark navy tactical officer jacket layered with gold-embroidered shoulder strap, crimson sacred cloth collar, brass takrut amulet chest rig and coiled red sai sin cord across neck, facing slightly right in all 3 panels; left panel: calm composed neutral expression with steady fierce eyes; center panel: furious battle-ready angry shout with furrowed brows, bared clenched teeth and glowing golden eyes; right panel: shocked hurt expression with gritted teeth, slight blood streak on cheek, bruised brow and wide alarmed eyes; bold crisp black ink outlines, high-contrast cel shading, dramatic warm gold edge accent strictly inside silhouette, solid flat pure chroma green background #00FF00, completely uniform unshaded background, no text, no labels, no borders, no green rim light
```

- **`portrait_siam_neutral.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, Thai exorcist captain "Captain Siam", early 30s, sharp determined jawline, swept-back dark black hair, faint scar across left eyebrow, dark navy tactical officer jacket with gold-trimmed shoulder strap, brass takrut chest rig and red sacred sai sin cord, facing slightly right, calm resolute neutral expression with steady focused eyes and slightly closed mouth, bold crisp black ink outlines, high-contrast cel shading, warm gold inner rim accent, generous top padding, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_siam_angry.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, Thai exorcist captain "Captain Siam", early 30s, sharp determined jawline, swept-back dark black hair, faint scar across left eyebrow, dark navy tactical officer jacket with gold-trimmed shoulder strap, brass takrut chest rig and red sacred sai sin cord, facing slightly right, intense furious battle-ready expression, deeply furrowed brows, shouting open mouth with clenched teeth, faint fierce amber-gold glow in eyes, dynamic wind-tousled hair, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_siam_hurt.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, Thai exorcist captain "Captain Siam", early 30s, sharp jawline, messy wind-blown dark black hair, dark navy tactical officer jacket slightly scuffed with brass takrut chest rig and red sacred sai sin cord, facing slightly right, shocked injured expression, wide tense eyes, raised furrowed brows, clenched gritted teeth, small scratch and dark blood trickle on cheek and forehead, sweat drop, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```

---

## 2. หมอผีนารี (Shaman Naree) — `portrait_naree` · `side: 'left'` · `#c06cff`

**3-Expression Sheet (`16:9`):**
```text
2D dark-anime visual novel dialogue portrait sheet, 3 separate bust-up portraits arranged horizontally side-by-side with wide empty flat green gaps between them, Thai dark-occult sorceress "Shaman Naree" in her mid 20s, fierce elegant features, raven black hair tied in a sharp high ponytail held by a gold lotus hairpin with loose framing bangs, dark crimson eyeshadow, tiny brass spirit-bell earrings, wearing charcoal modern tactical crop-jacket draped with a dark purple-and-crimson Thai sabai scarf printed with faint gold yantra lines, facing slightly right in all 3 panels; left panel: cool confident neutral smirk with sharp violet-tinted eyes; center panel: fierce angry battle glare with gritting fangs, intensely glowing violet eyes and wild hair; right panel: shocked wounded expression with widened eyes, slightly parted lips, blood smudge on corner of mouth and bruised temple; bold crisp black ink outlines, high-contrast cel shading, subtle magenta-violet highlight strictly inside silhouette, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no labels, no borders, no glow spilling onto background
```

- **`portrait_naree_neutral.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, Thai dark-occult sorceress "Shaman Naree", mid 20s, sharp elegant face, raven black high ponytail with gold lotus hairpin and loose bangs, dark crimson eyeliner, brass spirit-bell earrings, charcoal modern jacket with dark purple-crimson Thai yantra sabai scarf, facing slightly right, cool composed neutral expression with slight confident smirk and sharp dark-violet eyes, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_naree_angry.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, Thai dark-occult sorceress "Shaman Naree", mid 20s, sharp elegant face, wind-whipped raven black ponytail with gold lotus hairpin, dark crimson eyeliner, brass spirit-bell earrings, charcoal modern jacket with dark purple-crimson Thai yantra sabai scarf, facing slightly right, fierce furious combat expression, glaring narrowed glowing violet eyes, aggressive scowl baring teeth, intense determined brows, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_naree_hurt.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, Thai dark-occult sorceress "Shaman Naree", mid 20s, disheveled raven black ponytail and bangs, dark crimson eyeliner, brass spirit-bell earrings, scuffed charcoal modern jacket and tattered purple-crimson Thai yantra sabai scarf, facing slightly right, shocked injured expression, wide startled eyes, tense quivering lips, light blood smudge near mouth and forehead scrape, sweat drop, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```

---

## 3. มหาเถรคงคา (Maha Thera Khongkha) — `portrait_khongkha` · `side: 'left'` · `#ffd166`

**3-Expression Sheet (`16:9`):**
```text
2D dark-anime visual novel dialogue portrait sheet, 3 separate bust-up portraits arranged horizontally side-by-side with wide empty flat green gaps between them, venerable Thai exorcist elder monk "Maha Thera Khongkha" in his late 50s, shaved head, weathered stern sharp features, subtle dark sacred sak-yant ink lines visible along collar and neck, wearing deep dark burnt-saffron monastic robe (jiwon) wrapped with antique brass prayer beads (prakam) and a coiled white-gold sacred thread (sai sin) over one shoulder, facing slightly right in all 3 panels; left panel: serene stoic neutral expression with calm piercing eyes; center panel: stern wrathful chanting battle expression with sharp glowing golden eyes, taut brows and shouting mantra mouth; right panel: alarmed injured expression with widened eyes, clenched jaw, slight blood trickle along cheek and dusted scuffed robe; bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform unshaded background, no text, no labels, no borders, no green rim light
```

- **`portrait_khongkha_neutral.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, venerable Thai exorcist elder monk "Maha Thera Khongkha", late 50s, shaved head, weathered calm strong jawline, subtle dark sak-yant ink along neck, deep burnt-saffron monastic robe (jiwon) with heavy antique brass prayer beads around neck, facing slightly right, serene stoic neutral expression with calm wise piercing eyes and relaxed closed mouth, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_khongkha_angry.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, venerable Thai exorcist elder monk "Maha Thera Khongkha", late 50s, shaved head, weathered sharp face, sak-yant ink along neck, deep burnt-saffron monastic robe with antique brass prayer beads, facing slightly right, fierce righteous angry expression chanting a banishing mantra, furrowed brows, intense brightly glowing gold irises, open shouting mouth with clenched expression, veins subtly raised on temple, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_khongkha_hurt.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, venerable Thai exorcist elder monk "Maha Thera Khongkha", late 50s, shaved head, weathered face, scuffed deep burnt-saffron monastic robe with antique brass prayer beads, facing slightly right, shocked pained expression, wide solemn alarmed eyes, gritted teeth, faint blood trickle on brow and cheekbone, sweat bead, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```

---

## 4. จักรพล — ช่างกลกุมารา (Chakraphon) — `portrait_chakraphon` · `side: 'left'` · `#3ad6ff`

**3-Expression Sheet (`16:9`):**
```text
2D dark-anime visual novel dialogue portrait sheet, 3 separate bust-up portraits arranged horizontally side-by-side with wide empty flat green gaps between them, young Thai cyber-occult engineer "Chakraphon" in his early 20s, energetic sharp face, tousled dark charcoal hair, high-tech amber-and-cyan AR mechanic goggles pushed up on forehead, wearing dark slate utility workshop jacket patched with Thai yantra emblems, glowing thin cyan cable seams along collar, and a brass miniature Kuman talisman pendant hanging on lanyard, facing slightly right in all 3 panels; left panel: bright confident neutral grin with observant eyes; center panel: hyped fierce angry battle yell with squinted fiery eyes, furrowed brows and shouting mouth; right panel: panicked shocked injured expression with crooked cracked goggles, wide startled eyes, sweat drops, bruised cheek and grime smudge; bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform unshaded background, no text, no labels, no borders, no glow spilling onto background
```

- **`portrait_chakraphon_neutral.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, young Thai cyber-occult engineer "Chakraphon", early 20s, sharp lively face, tousled dark hair, sleek AR mechanic goggles with cyan glass pushed up on forehead, dark slate tech jacket with Thai yantra patches, subtle cyan trim seams and brass amulet lanyard, facing slightly right, confident friendly neutral expression with slight wry grin, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_chakraphon_angry.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, young Thai cyber-occult engineer "Chakraphon", early 20s, tousled dark hair, AR mechanic goggles on forehead, dark slate tech jacket with Thai yantra patches and brass amulet lanyard, facing slightly right, fierce determined angry battle expression, knitted brows, glaring glowing cyan-lit eyes, shouting confident combat yell, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_chakraphon_hurt.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, young Thai cyber-occult engineer "Chakraphon", early 20s, messy dark hair, cracked slightly crooked AR mechanic goggles on forehead, soot-smudged dark slate tech jacket and brass amulet lanyard, facing slightly right, shocked pained expression, wide alarmed eyes, gritted teeth, dirt smudge and thin blood scratch across cheek, sweat drops, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```

---

## 5. ดร.เมฆา (Dr. Mekha) — `portrait_mekha` · `side: 'right'` · `#ff2a44`

**3-Expression Sheet (`16:9`):**
```text
2D dark-anime visual novel dialogue portrait sheet, 3 separate bust-up portraits arranged horizontally side-by-side with wide empty flat green gaps between them, charismatic sinister Thai antagonist "Dr. Mekha" in his mid 30s, pale aristocratic gaunt face, sleek slicked-back obsidian black hair with a single loose strand falling over forehead, thin gold-rimmed glasses glinting faintly crimson, faint glowing dark-red third-eye yantra mark etched on center forehead, wearing sleek matte-black high-collared surgical coat fused with ornate dark-crimson Thai ritual robe lapels and gold Khmer yantra embroidery, facing slightly left in all 3 panels; left panel: eerie calm cold neutral smile with calculating eyes; center panel: terrifying manic furious glare with cracked glass lens, glowing blood-red eyes and bared sinister grin; right panel: shocked shaken damaged expression with shattered tilted glasses, widened disbelieving eyes, dark blood trickle down forehead and ruffled hair; bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, completely uniform unshaded background, no text, no labels, no borders, no glow spilling onto background
```

- **`portrait_mekha_neutral.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, charismatic sinister Thai antagonist "Dr. Mekha", mid 30s, pale sharp aristocratic face, slicked-back obsidian black hair with one loose strand, thin gold-rimmed glasses with faint crimson glint, small dark-red yantra third-eye mark on forehead, matte-black high-collared surgical coat fused with crimson-and-gold Thai ritual lapels, facing slightly left, cold serene neutral expression with eerie slight condescending smile, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_mekha_angry.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, charismatic sinister Thai antagonist "Dr. Mekha", mid 30s, pale sharp face, disheveled slicked-back obsidian hair, gold-rimmed glasses with one hairline crack, glowing bright crimson yantra third-eye mark on forehead, matte-black surgical coat with crimson-gold Thai ritual lapels, facing slightly left, intense manic furious battle expression, deeply narrowed glowing blood-red eyes, sinister enraged bared teeth grin, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
- **`portrait_mekha_hurt.png` (`1:1`):**
```text
2D dark-anime visual novel dialogue bust portrait, charismatic sinister Thai antagonist "Dr. Mekha", mid 30s, pale sharp face, messy loosened black hair, cracked skewed gold-rimmed glasses, dim flickering crimson third-eye mark on forehead, torn scuffed matte-black surgical coat collar, facing slightly left, shocked disbelieving injured expression, wide stunned pupils, tense parted mouth, thin dark blood trickle from temple and corner of lip, bold crisp black ink outlines, high-contrast cel shading, solid flat pure chroma green background #00FF00, uniform unshaded background, no text, no borders
```
