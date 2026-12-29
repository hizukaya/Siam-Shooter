// High-resolution atmospheric textures & detailed Thai dark-fantasy landmarks.
// Note: Any key already preloaded from ASF-generated PNGs (Stages 1-3 floors & 6 core props)
// is skipped automatically by makeTex so AI-painted plates remain untouched!

function makeTex(scene, key, w, h, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  drawFn(ctx, w, h);
  tex.refresh();
}

function drawNoiseSpecks(c, w, h, count, seed, colors, maxAlpha = 0.08) {
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 4 + rand() * 34;
    const col = colors[i % colors.length];
    const g = c.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, `rgba(${col},${(0.02 + rand() * maxAlpha).toFixed(3)})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
}

export function buildWeaponIconUri(weaponIndex) {
  const icons = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M18 30 L5 13 Q18 3 31 13 Z" fill="#facc15" stroke="#09090b" stroke-width="2"/><path d="M18 30 L18 8 M18 30 L11 11 M18 30 L25 11" stroke="#78350f" stroke-width="1.5"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M4 21 L28 11 L31 15 L12 24 L8 31 L4 29 Z" fill="#e2e8f0" stroke="#09090b" stroke-width="2"/><circle cx="30" cy="8" r="2.5" fill="#fff"/><circle cx="33" cy="14" r="2" fill="#fff"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect x="7" y="12" width="10" height="18" rx="3" fill="#ef4444" stroke="#facc15" stroke-width="2"/><rect x="19" y="8" width="10" height="18" rx="3" fill="#dc2626" stroke="#facc15" stroke-width="2"/><path d="M12 12 L16 5 L24 8" stroke="#fde047" stroke-width="2" fill="none"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M6 30 L24 12 L28 6 L30 14 L12 30 Z" fill="#f472b6" stroke="#fde047" stroke-width="2"/><circle cx="28" cy="8" r="4" fill="#fef08a"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><polygon points="21,3 9,19 17,19 14,33 27,15 19,15" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M8 28 L27 7 Q31 12 20 22 L11 31 Z" fill="#38bdf8" stroke="#fef08a" stroke-width="1.8"/><path d="M7 24 L13 30" stroke="#78350f" stroke-width="3.5"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle cx="18" cy="19" r="10" fill="#22c55e" stroke="#bbf7d0" stroke-width="2"/><circle cx="14" cy="16" r="3" fill="#dcfce7"/><circle cx="23" cy="12" r="3" fill="#4ade80"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M23 6 A12 12 0 1 0 29 25 A9 9 0 1 1 23 6 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M18 5 Q26 7 27 22 L30 27 L6 27 L9 22 Q10 7 18 5 Z" fill="#f43f5e" stroke="#facc15" stroke-width="2"/><circle cx="18" cy="29" r="3" fill="#fde047"/></svg>`
  ];
  return `data:image/svg+xml;utf8,${encodeURIComponent(icons[weaponIndex] || icons[0])}`;
}

export function buildAllProceduralTextures(scene) {
  makeTex(scene, 'pixel_white', 8, 8, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
  });

  makeTex(scene, 'light_radial', 256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.62)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });

  makeTex(scene, 'light_cone', 460, 300, (c, w, h) => {
    const g = c.createRadialGradient(18, h / 2, 8, 18, h / 2, w - 20);
    g.addColorStop(0, 'rgba(255,248,220,0.95)');
    g.addColorStop(0.45, 'rgba(255,240,190,0.46)');
    g.addColorStop(1, 'rgba(255,230,170,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(14, h / 2); c.lineTo(w, 10); c.lineTo(w, h - 10); c.closePath(); c.fill();
  });

  makeTex(scene, 'fog_wisp', 360, 360, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(186,210,235,0.20)');
    g.addColorStop(0.55, 'rgba(100,130,165,0.09)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });

  makeTex(scene, 'rain_streak', 4, 30, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(148,197,255,0)');
    g.addColorStop(0.7, 'rgba(186,230,253,0.78)');
    g.addColorStop(1, 'rgba(255,255,255,0.95)');
    c.fillStyle = g; c.fillRect(1, 0, 2, h);
  });

  makeTex(scene, 'lotus_petal', 18, 18, (c) => {
    c.fillStyle = '#fb7185';
    c.beginPath(); c.moveTo(9, 1); c.quadraticCurveTo(17, 9, 9, 17); c.quadraticCurveTo(1, 9, 9, 1); c.fill();
    c.fillStyle = '#ffe4e6'; c.beginPath(); c.arc(9, 11, 2.5, 0, Math.PI * 2); c.fill();
  });

  // Fallback procedural floors (only used if preloaded PNGs weren't present + Stages 4 & 5 detailed plates)
  makeTex(scene, 'floor_storm_temple', 512, 512, (c, w, h) => {
    c.fillStyle = '#12161e'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 260, 101, ['45,58,82', '10,14,20', '34,84,78'], 0.16);
  });

  makeTex(scene, 'floor_neon_alley', 512, 512, (c, w, h) => {
    c.fillStyle = '#0c0e15'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 280, 202, ['32,38,54', '236,72,153', '56,189,248'], 0.10);
  });

  makeTex(scene, 'floor_blood_swamp', 512, 512, (c, w, h) => {
    c.fillStyle = '#150c10'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 280, 303, ['58,28,36', '159,18,57', '30,48,38'], 0.14);
  });

  // Stage 3: Concrete Garage Floor with Tire Skid Marks & Rusty Drainage (Cursed Depot)
  makeTex(scene, 'floor_cursed_depot', 512, 512, (c, w, h) => {
    c.fillStyle = '#141214'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 260, 333, ['42,36,34', '20,16,18', '120,53,15'], 0.14);
    c.strokeStyle = 'rgba(250,204,21,0.16)'; c.lineWidth = 4;
    for (let y = 128; y < h; y += 256) {
      c.setLineDash([28, 22]);
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    }
    c.setLineDash([]);
    c.strokeStyle = 'rgba(0,0,0,0.48)'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(0, 64); c.quadraticCurveTo(256, 150, 512, 82); c.stroke();
  });

  // Stage 4: Dark Rippling Canal Water & Submerged Teak Planks (Phantom Floating Market)
  makeTex(scene, 'floor_ghost_market', 512, 512, (c, w, h) => {
    c.fillStyle = '#07131a'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 280, 444, ['14,74,94', '8,32,48', '56,189,248'], 0.14);
    c.strokeStyle = 'rgba(56,189,248,0.14)'; c.lineWidth = 2;
    for (let y = 40; y < h; y += 56) {
      c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(170, y - 10, 340, y + 10, w, y); c.stroke();
    }
  });

  // Stage 7: Asphalt Bridge Deck with Expansion Joints & Golden Lane Markings
  makeTex(scene, 'floor_cursed_bridge', 512, 512, (c, w, h) => {
    c.fillStyle = '#12151e'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 260, 777, ['38,46,66', '15,23,42', '56,189,248'], 0.12);
    c.fillStyle = 'rgba(250,204,21,0.28)';
    for (let x = 24; x < w; x += 96) c.fillRect(x, 250, 54, 10);
    c.strokeStyle = 'rgba(15,23,42,0.85)'; c.lineWidth = 4;
    for (let x = 128; x < w; x += 256) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
    }
  });

  // Stage 8: Abandoned MRT Ghost Subway Station (Ceramic Tiles + Yellow Warning Edge + Rails)
  makeTex(scene, 'floor_mrt_ghost_line', 512, 512, (c, w, h) => {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 240, 808, ['30,45,58', '8,18,24', '34,211,238'], 0.11);
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        c.strokeStyle = 'rgba(15,23,42,0.72)'; c.lineWidth = 2;
        c.strokeRect(x + 1, y + 1, 62, 62);
      }
    }
    // Yellow tactile subway platform warning strip + dim steel rail tracks
    c.fillStyle = 'rgba(250,204,21,0.26)';
    c.fillRect(0, 210, w, 16);
    c.fillStyle = 'rgba(10,14,20,0.88)';
    c.fillRect(0, 226, w, 100);
    c.strokeStyle = 'rgba(148,163,184,0.34)'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, 248); c.lineTo(w, 248); c.moveTo(0, 304); c.lineTo(w, 304); c.stroke();
    for (let x = 12; x < w; x += 48) {
      c.fillStyle = 'rgba(51,65,85,0.45)'; c.fillRect(x, 236, 12, 80);
    }
  });

  // Stage 9: Puppeteer Graveyard (Cracked Ash Soil + Faded Spirit Talismans)
  makeTex(scene, 'floor_puppet_graveyard', 512, 512, (c, w, h) => {
    c.fillStyle = '#141019'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 300, 909, ['48,32,62', '24,18,30', '168,85,247', '120,113,108'], 0.13);
    c.strokeStyle = 'rgba(168,85,247,0.12)'; c.lineWidth = 2;
    for (const [cx, cy] of [[128, 128], [384, 384]]) {
      c.beginPath(); c.arc(cx, cy, 42, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(cx - 28, cy); c.lineTo(cx + 28, cy); c.moveTo(cx, cy - 28); c.lineTo(cx, cy + 28); c.stroke();
    }
    // Scattered torn yellow spirit paper slips
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate((i * 89 + 40) % 460, (i * 137 + 50) % 460);
      c.rotate(i * 0.6);
      c.fillStyle = 'rgba(250,204,21,0.18)'; c.fillRect(-10, -4, 20, 8);
      c.restore();
    }
  });

  // Stage 10: Signal Spire Rooftop (Diamond-Plate Steel + High-Voltage Cyan Lines)
  makeTex(scene, 'floor_signal_spire', 512, 512, (c, w, h) => {
    c.fillStyle = '#0c1220'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 240, 1010, ['30,58,96', '15,23,42', '56,189,248', '250,204,21'], 0.12);
    c.strokeStyle = 'rgba(56,189,248,0.18)'; c.lineWidth = 2;
    for (let i = 0; i <= w; i += 128) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke();
      c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke();
    }
    c.strokeStyle = 'rgba(250,204,21,0.22)'; c.lineWidth = 3;
    c.strokeRect(24, 24, w - 48, h - 48);
    c.strokeStyle = 'rgba(56,189,248,0.25)'; c.lineWidth = 2;
    c.beginPath(); c.arc(256, 256, 110, 0, Math.PI * 2); c.stroke();
  });

  // Stage 11: Subterranean Sewer Sanctum (Mossy Brick + Toxic Green Drainage Channels)
  makeTex(scene, 'floor_sewer_sanctum', 512, 512, (c, w, h) => {
    c.fillStyle = '#0b120e'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 280, 1111, ['22,52,32', '10,20,14', '34,197,94', '74,222,128'], 0.14);
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 96) {
        c.strokeStyle = 'rgba(15,28,20,0.78)'; c.lineWidth = 2.5;
        c.strokeRect(x + (y % 128 === 0 ? 0 : 48), y, 96, 64);
      }
    }
    const g = c.createLinearGradient(0, 190, 0, 322);
    g.addColorStop(0, 'rgba(34,197,94,0)'); g.addColorStop(0.5, 'rgba(34,197,94,0.22)'); g.addColorStop(1, 'rgba(34,197,94,0)');
    c.fillStyle = g; c.fillRect(0, 190, w, 132);
  });

  makeTex(scene, 'oil_spill', 180, 140, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(12,10,16,0.94)');
    g.addColorStop(0.65, 'rgba(28,25,38,0.82)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.48, h * 0.42, 0.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(168,85,247,0.25)'; c.lineWidth = 2; c.stroke();
  });

  // Stage 4: Ultra-Detailed Brushed Gunmetal Bio-Lab Plating with Yantra Conduits & Grates
  makeTex(scene, 'floor_cyber_lab', 512, 512, (c, w, h) => {
    c.fillStyle = '#081018'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 260, 404, ['26,48,70', '4,9,16', '56,189,248', '14,116,144'], 0.11);
    const sz = 128;
    for (let y = 0; y < h; y += sz) {
      for (let x = 0; x < w; x += sz) {
        // Chamfered steel floor deck
        const g = c.createLinearGradient(x, y, x + sz, y + sz);
        g.addColorStop(0, 'rgba(30,46,66,0.45)');
        g.addColorStop(0.5, 'rgba(13,22,34,0.22)');
        g.addColorStop(1, 'rgba(5,10,18,0.52)');
        c.fillStyle = g;
        c.fillRect(x + 3, y + 3, sz - 6, sz - 6);
        c.strokeStyle = 'rgba(2,6,12,0.85)'; c.lineWidth = 3;
        c.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
        c.strokeStyle = 'rgba(56,189,248,0.16)'; c.lineWidth = 1.5;
        c.strokeRect(x + 5, y + 5, sz - 10, sz - 10);
        // Corner titanium bolts
        c.fillStyle = 'rgba(148,163,184,0.28)';
        for (const [bx, by] of [[x + 11, y + 11], [x + sz - 13, y + 11], [x + 11, y + sz - 13], [x + sz - 13, y + sz - 13]]) {
          c.beginPath(); c.arc(bx, by, 2.2, 0, Math.PI * 2); c.fill();
        }
      }
    }
    // Recessed industrial ventilation grates with glowing cyan underglow
    for (const [gx, gy] of [[128, 128], [384, 384]]) {
      const hg = c.createRadialGradient(gx + 64, gy + 64, 8, gx + 64, gy + 64, 88);
      hg.addColorStop(0, 'rgba(34,211,238,0.22)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = hg; c.fillRect(gx - 20, gy - 20, 168, 168);
      c.fillStyle = '#040911'; c.fillRect(gx + 22, gy + 22, 84, 84);
      c.strokeStyle = '#1e293b'; c.lineWidth = 4;
      for (let i = 28; i < 102; i += 10) {
        c.beginPath(); c.moveTo(gx + i, gy + 24); c.lineTo(gx + i, gy + 104); c.stroke();
      }
      // Hazard diagonal border stripe
      c.strokeStyle = 'rgba(234,179,8,0.26)'; c.lineWidth = 2.5;
      c.strokeRect(gx + 16, gy + 16, 96, 96);
    }
    // Subtle glowing occult-circuit trace connecting tiles seamlessly
    c.strokeStyle = 'rgba(56,189,248,0.22)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 256); c.lineTo(512, 256);
    c.moveTo(256, 0); c.lineTo(256, 512);
    c.stroke();
  });

  // Stage 5: Cracked Black Obsidian Marble with Tarnished Gold Thai Mandala Inlay & Crimson Veins
  makeTex(scene, 'floor_blood_sanctum', 512, 512, (c, w, h) => {
    c.fillStyle = '#0f050a'; c.fillRect(0, 0, w, h);
    drawNoiseSpecks(c, w, h, 300, 505, ['52,14,26', '16,5,10', '190,18,60', '161,98,7'], 0.14);
    const sz = 128;
    for (let y = 0; y < h; y += sz) {
      for (let x = 0; x < w; x += sz) {
        const g = c.createLinearGradient(x, y, x + sz, y + sz);
        g.addColorStop(0, 'rgba(42,14,24,0.42)');
        g.addColorStop(1, 'rgba(12,4,8,0.62)');
        c.fillStyle = g;
        c.fillRect(x + 2, y + 2, sz - 4, sz - 4);
        c.strokeStyle = 'rgba(0,0,0,0.72)'; c.lineWidth = 2.5;
        c.strokeRect(x + 2, y + 2, sz - 4, sz - 4);
      }
    }
    // Tarnished gold & crimson circular Thai sanctum filigree
    c.strokeStyle = 'rgba(250,204,21,0.16)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(256, 256, 178, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(256, 256, 134, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(244,63,94,0.16)'; c.lineWidth = 2;
    c.strokeRect(56, 56, w - 112, h - 112);
    // Glowing blood fissures radiating from stone cracks
    c.strokeStyle = 'rgba(225,29,72,0.24)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(48, 92); c.lineTo(145, 162); c.lineTo(205, 148);
    c.moveTo(460, 410); c.lineTo(355, 340); c.lineTo(310, 380);
    c.stroke();
  });

  // High-detail Architectural Walls & Stage 2/4 Landmarks
  makeTex(scene, 'wall_temple', 128, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#4f433c'); g.addColorStop(0.5, '#2b221e'); g.addColorStop(1, '#120e0d');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ca8a04'; c.lineWidth = 2.5; c.strokeRect(3, 3, w - 6, h - 6);
    c.strokeStyle = '#09090b'; c.lineWidth = 1.5; c.strokeRect(1, 1, w - 2, h - 2);
    c.fillStyle = 'rgba(250,204,21,0.18)';
    for (let x = 14; x < w - 12; x += 26) {
      c.fillRect(x, 11, 11, h - 22);
      c.strokeStyle = 'rgba(120,53,15,0.6)'; c.lineWidth = 1; c.strokeRect(x, 11, 11, h - 22);
    }
  });

  makeTex(scene, 'wall_cyber', 128, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#24384e'); g.addColorStop(0.55, '#132030'); g.addColorStop(1, '#09111a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#38bdf8'; c.lineWidth = 2.5; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = 'rgba(244,63,94,0.65)'; c.fillRect(10, 8, w - 20, 5);
    c.fillStyle = 'rgba(56,189,248,0.45)'; c.fillRect(12, h - 13, w - 24, 4);
    for (let x = 22; x < w - 16; x += 28) {
      c.fillStyle = '#0f172a'; c.fillRect(x, 18, 12, h - 36);
    }
  });

  // Rich 3/4 Top-Down Bio-Containment Pod (Stage 4)
  makeTex(scene, 'cyber_pod', 96, 116, (c, w, h) => {
    const cx = w / 2, cy = h * 0.52;
    c.fillStyle = 'rgba(0,0,0,0.58)'; c.beginPath(); c.ellipse(cx, h - 12, 36, 16, 0, 0, Math.PI * 2); c.fill();
    // Steel pedestal base
    const baseG = c.createLinearGradient(14, h - 34, w - 14, h - 10);
    baseG.addColorStop(0, '#334155'); baseG.addColorStop(1, '#0f172a');
    c.fillStyle = baseG; c.beginPath(); c.roundRect(16, h - 34, w - 32, 22, 6); c.fill();
    c.strokeStyle = '#475569'; c.lineWidth = 2; c.stroke();
    // Glowing cyan glass tank
    const tankG = c.createLinearGradient(20, 18, w - 20, h - 30);
    tankG.addColorStop(0, 'rgba(103,232,249,0.85)');
    tankG.addColorStop(0.5, 'rgba(14,116,144,0.78)');
    tankG.addColorStop(1, 'rgba(8,47,73,0.92)');
    c.fillStyle = tankG; c.beginPath(); c.roundRect(22, 20, w - 44, h - 50, 12); c.fill();
    c.strokeStyle = '#94a3b8'; c.lineWidth = 3; c.stroke();
    // Floating horror specimen inside fluid
    c.fillStyle = 'rgba(6,24,38,0.82)';
    c.beginPath(); c.ellipse(cx, cy, 13, 18, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f43f5e'; c.beginPath(); c.arc(cx - 4, cy - 6, 2, 0, Math.PI * 2); c.arc(cx + 4, cy - 6, 2, 0, Math.PI * 2); c.fill();
    // Specular glass highlight + Steel cap
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(27, 26, 6, h - 62);
    c.fillStyle = '#1e293b'; c.beginPath(); c.roundRect(18, 12, w - 36, 14, 5); c.fill();
    c.strokeStyle = '#38bdf8'; c.lineWidth = 2; c.stroke();
  });

  // Rich Thai Night-Market Stall with Striped Awning & Warm Edison Bulbs (Stage 2)
  makeTex(scene, 'market_stall', 160, 108, (c, w, h) => {
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.roundRect(8, 14, w - 10, h - 14, 8); c.fill();
    // Wooden counter & crates underneath
    c.fillStyle = '#451a03'; c.fillRect(14, h - 32, w - 28, 22);
    c.strokeStyle = '#1c0a00'; c.lineWidth = 2; c.strokeRect(14, h - 32, w - 28, 22);
    // Angled striped Thai market awning roof
    const stripes = 8, sw = (w - 12) / stripes;
    for (let i = 0; i < stripes; i++) {
      const g = c.createLinearGradient(0, 8, 0, h - 26);
      g.addColorStop(0, i % 2 === 0 ? '#991b1b' : '#1e293b');
      g.addColorStop(1, i % 2 === 0 ? '#450a0a' : '#0f172a');
      c.fillStyle = g;
      c.fillRect(6 + i * sw, 8, sw + 0.5, h - 34);
    }
    c.strokeStyle = '#eab308'; c.lineWidth = 2.5; c.strokeRect(6, 8, w - 12, h - 34);
    // Warm hanging string lights along front eave
    for (let x = 20; x < w - 16; x += 24) {
      const lg = c.createRadialGradient(x, h - 24, 1, x, h - 24, 10);
      lg.addColorStop(0, '#fef08a'); lg.addColorStop(0.5, 'rgba(251,146,60,0.45)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = lg; c.fillRect(x - 10, h - 34, 20, 20);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, h - 24, 3, 0, Math.PI * 2); c.fill();
    }
  });

  makeTex(scene, 'lore_scroll', 38, 38, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = c.createRadialGradient(cx, cy, 3, cx, cy, 18);
    g.addColorStop(0, 'rgba(250,204,21,0.9)'); g.addColorStop(1, 'rgba(250,204,21,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fef3c7'; c.fillRect(9, 12, 20, 14);
    c.strokeStyle = '#b45309'; c.lineWidth = 2; c.strokeRect(9, 12, 20, 14);
    c.fillStyle = '#dc2626'; c.fillRect(17, 12, 4, 14);
  });

  makeTex(scene, 'guardian_giant', 360, 360, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    const bg = c.createRadialGradient(cx, cy, 18, cx, cy, 174);
    bg.addColorStop(0, 'rgba(254,240,138,0.45)');
    bg.addColorStop(0.5, 'rgba(244,63,94,0.22)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = bg; c.fillRect(0, 0, w, h);

    // Outer Dark-Ink Contrast Halo + Twin Sacred Khom Rings
    c.strokeStyle = 'rgba(15,6,10,0.85)'; c.lineWidth = 10;
    c.beginPath(); c.arc(cx, cy, 152, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#facc15'; c.lineWidth = 3.5;
    c.beginPath(); c.arc(cx, cy, 152, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#fef08a'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(cx, cy, 138, 0, Math.PI * 2); c.stroke();

    // 16 Ornate Thai Kanok Flame Blades radiating from Sacred Ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      c.save(); c.translate(cx, cy); c.rotate(a);
      c.fillStyle = i % 2 === 0 ? '#facc15' : '#f43f5e';
      c.strokeStyle = '#18080c'; c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(116, 0);
      c.quadraticCurveTo(138, -11, 166, 0);
      c.quadraticCurveTo(138, 11, 116, 0);
      c.fill(); c.stroke();
      c.restore();
    }

    // Dual Counter-Rotated Sacred Yantra Squares (8-Point Star of Siam)
    for (let sq = 0; sq < 2; sq++) {
      c.save(); c.translate(cx, cy); c.rotate(sq * (Math.PI / 4));
      c.strokeStyle = sq === 0 ? '#fde047' : '#fb7185';
      c.lineWidth = 3.2;
      c.strokeRect(-82, -82, 164, 164);
      c.restore();
    }

    // 8 Inner Crimson-Gold Lotus Petals + Blinding Yantra Unalom Core
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      c.save(); c.translate(cx, cy); c.rotate(a);
      const pg = c.createLinearGradient(18, 0, 74, 0);
      pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.45, '#fde047'); pg.addColorStop(1, '#e11d48');
      c.fillStyle = pg; c.strokeStyle = '#14050a'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(16, 0); c.quadraticCurveTo(46, -15, 74, 0); c.quadraticCurveTo(46, 15, 16, 0);
      c.fill(); c.stroke();
      c.restore();
    }

    c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(cx, cy, 32, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI * 2); c.fill();
  });

  makeTex(scene, 'crate_dark', 52, 52, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5c3622'); g.addColorStop(1, '#2b170d');
    c.fillStyle = g; c.fillRect(3, 3, w - 6, h - 6);
    c.strokeStyle = '#140a05'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6);
    c.beginPath(); c.moveTo(5, 5); c.lineTo(w - 5, h - 5); c.moveTo(w - 5, 5); c.lineTo(5, h - 5); c.stroke();
    c.strokeStyle = '#eab308'; c.lineWidth = 2; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#dc2626'; c.fillRect(w / 2 - 4, h / 2 - 6, 8, 12);
  });

  makeTex(scene, 'barrel_tnt', 46, 52, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.ellipse(cx, h - 6, 18, 8, 0, 0, Math.PI * 2); c.fill();
    const g = c.createLinearGradient(8, 6, w - 8, h - 8);
    g.addColorStop(0, '#f87171'); g.addColorStop(0.45, '#dc2626'); g.addColorStop(1, '#7f1d1d');
    c.fillStyle = g; c.beginPath(); c.roundRect(8, 6, w - 16, h - 14, 8); c.fill();
    c.strokeStyle = '#09090b'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#facc15'; c.fillRect(9, cy - 5, w - 18, 10);
    c.fillStyle = '#450a0a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('!', cx, cy);
  });

  makeTex(scene, 'drop_medkit', 34, 34, (c, w, h) => {
    c.fillStyle = '#0f172a'; c.fillRect(2, 2, w - 4, h - 4);
    c.strokeStyle = '#22c55e'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#22c55e'; c.fillRect(14, 7, 6, 20); c.fillRect(7, 14, 20, 6);
  });

  makeTex(scene, 'drop_ammo', 34, 34, (c, w, h) => {
    c.fillStyle = '#1e293b'; c.fillRect(3, 5, w - 6, h - 10);
    c.strokeStyle = '#eab308'; c.lineWidth = 2.5; c.strokeRect(3, 5, w - 6, h - 10);
    c.fillStyle = '#facc15'; c.fillRect(9, 10, 4, 14); c.fillRect(15, 10, 4, 14); c.fillRect(21, 10, 4, 14);
  });

  makeTex(scene, 'drop_money', 30, 30, (c, w, h) => {
    c.fillStyle = '#eab308'; c.beginPath(); c.arc(w / 2, h / 2, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fef08a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#422006'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('฿', w / 2, h / 2 + 1);
  });

  makeTex(scene, 'drop_relic', 42, 42, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = c.createRadialGradient(cx, cy, 4, cx, cy, 20);
    g.addColorStop(0, '#fef08a'); g.addColorStop(0.6, '#f97316'); g.addColorStop(1, 'rgba(249,115,22,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx, 6); c.lineTo(w - 6, cy); c.lineTo(cx, h - 6); c.lineTo(6, cy); c.closePath(); c.fill();
  });

  makeTex(scene, 'proj_thread', 46, 16, (c, w, h) => {
    const glow = c.createLinearGradient(0, h / 2, w, h / 2);
    glow.addColorStop(0, 'rgba(255,255,255,0)');
    glow.addColorStop(0.55, 'rgba(253,224,71,0.75)');
    glow.addColorStop(1, '#ffffff');
    c.fillStyle = glow;
    c.beginPath(); c.moveTo(0, h / 2); c.quadraticCurveTo(w * 0.65, 1, w - 2, h / 2); c.quadraticCurveTo(w * 0.65, h - 1, 0, h / 2); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(14, h / 2); c.lineTo(w - 4, h / 2 - 2.2); c.lineTo(w - 1, h / 2); c.lineTo(w - 4, h / 2 + 2.2); c.closePath(); c.fill();
  });

  makeTex(scene, 'proj_firecracker', 38, 22, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.65, h / 2, 2, w * 0.65, h / 2, 13);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.38, '#fde047'); g.addColorStop(0.75, '#f97316'); g.addColorStop(1, 'rgba(239,68,68,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(w * 0.56, h / 2, 16, 9, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w * 0.68, h / 2, 4, 0, Math.PI * 2); c.fill();
  });

  makeTex(scene, 'proj_firework', 54, 26, (c, w, h) => {
    const tg = c.createLinearGradient(0, h / 2, 26, h / 2);
    tg.addColorStop(0, 'rgba(253,224,71,0)'); tg.addColorStop(1, '#fb923c');
    c.fillStyle = tg; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(24, 5); c.lineTo(24, h - 5); c.closePath(); c.fill();
    c.fillStyle = '#e11d48'; c.strokeStyle = '#18060c'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(52, h / 2); c.lineTo(30, 3); c.lineTo(18, 7); c.lineTo(22, h / 2); c.lineTo(18, h - 7); c.lineTo(30, h - 3); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(50, h / 2); c.lineTo(34, 8); c.lineTo(30, h / 2); c.lineTo(34, h - 8); c.closePath(); c.fill();
  });

  makeTex(scene, 'proj_blade', 48, 22, (c, w, h) => {
    const g = c.createLinearGradient(6, 0, w, 0);
    g.addColorStop(0, '#94a3b8'); g.addColorStop(0.55, '#e0f2fe'); g.addColorStop(1, '#ffffff');
    c.fillStyle = g; c.strokeStyle = '#0f172a'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(46, h / 2); c.lineTo(16, 2); c.lineTo(8, h / 2); c.lineTo(16, h - 2); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#facc15'; c.fillRect(0, h / 2 - 3, 10, 6);
  });

  makeTex(scene, 'proj_orb', 38, 38, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, 18);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.32, '#4ade80'); g.addColorStop(0.7, '#15803d'); g.addColorStop(1, 'rgba(5,46,22,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#bbf7d0'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(cx, cy, 11, 0.2, Math.PI * 1.5); c.stroke();
  });

  makeTex(scene, 'proj_arrow', 60, 24, (c, w, h) => {
    const tg = c.createLinearGradient(0, h / 2, 42, h / 2);
    tg.addColorStop(0, 'rgba(253,224,71,0)'); tg.addColorStop(0.5, 'rgba(244,114,182,0.8)'); tg.addColorStop(1, '#ffffff');
    c.fillStyle = tg; c.fillRect(2, h / 2 - 2.2, 42, 4.4);
    c.fillStyle = '#facc15'; c.strokeStyle = '#450a0a'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(58, h / 2); c.lineTo(36, 2); c.lineTo(42, h / 2); c.lineTo(36, h - 2); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(55, h / 2); c.lineTo(42, 7); c.lineTo(45, h / 2); c.lineTo(42, h - 7); c.closePath(); c.fill();
  });

  makeTex(scene, 'proj_enemy', 34, 34, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = c.createRadialGradient(cx, cy, 2, cx, cy, 16);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.32, '#fef08a');
    g.addColorStop(0.55, '#f43f5e');
    g.addColorStop(0.82, 'rgba(24,4,10,0.92)');
    g.addColorStop(1, 'rgba(24,4,10,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(cx, cy, 8.5, 0, Math.PI * 2); c.stroke();
  });
}
