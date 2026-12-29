/**
 * Lightweight 2D Character Portrait Dynamic Rim-Relighting & Breathing/Sway Animator.
 * Renders a cutout character PNG onto Canvas2D with subtle breathing, hair/cape sway,
 * and directional rim lighting driven by scene mood or cursor/torch position.
 */
export class PortraitRelightRenderer {
  /**
   * @param {HTMLImageElement | ImageBitmap} image - Transparent cutout character image
   * @param {Object} [opts]
   * @param {string} [opts.rimColor="#ffd9a0"]
   * @param {number} [opts.rimOffsetPx=3]
   * @param {number} [opts.breathAmpPx=2.2]
   * @param {number} [opts.swayAmpPx=3.0]
   */
  constructor(image, opts = {}) {
    this.image = image;
    this.rimColor = opts.rimColor ?? "#ffd9a0";
    this.rimOffsetPx = opts.rimOffsetPx ?? 3;
    this.breathAmpPx = opts.breathAmpPx ?? 2.2;
    this.swayAmpPx = opts.swayAmpPx ?? 3.0;
    this.#tintCanvas = typeof document !== "undefined" ? document.createElement("canvas") : null;
    this.#rebuildRimMask();
  }

  #tintCanvas;

  setRimColor(hexColor) {
    if (this.rimColor === hexColor) return;
    this.rimColor = hexColor;
    this.#rebuildRimMask();
  }

  #rebuildRimMask() {
    if (!this.#tintCanvas || !this.image?.width) return;
    this.#tintCanvas.width = this.image.width;
    this.#tintCanvas.height = this.image.height;
    const tctx = this.#tintCanvas.getContext("2d");
    tctx.clearRect(0, 0, this.#tintCanvas.width, this.#tintCanvas.height);
    tctx.drawImage(this.image, 0, 0);
    tctx.globalCompositeOperation = "source-in";
    tctx.fillStyle = this.rimColor;
    tctx.fillRect(0, 0, this.#tintCanvas.width, this.#tintCanvas.height);
    tctx.globalCompositeOperation = "source-over";
  }

  /**
   * Draw animated, rim-lit character with cohesive breathing & subtle sway (zero strip tearing!).
   * Feet stay firmly planted on (x, y) while upper body breathes and catches dynamic directional rim light.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x - Bottom-center X on canvas
   * @param {number} y - Bottom-center Y on canvas
   * @param {number} timeSec - Elapsed time in seconds
   * @param {{ lightDirX?: number, lightDirY?: number, scale?: number, RimAlpha?: number, ambientAlpha?: number, swayAmpDeg?: number }} [state]
   */
  draw(ctx, x, y, timeSec, state = {}) {
    const img = this.image;
    if (!img?.width) return;
    const scale = state.scale ?? 1;
    const lightX = Math.max(-1, Math.min(1, state.lightDirX ?? 0.6));
    const lightY = Math.max(-1, Math.min(1, state.lightDirY ?? -0.4));
    const rimAlpha = state.RimAlpha ?? 0.52;
    const ambientAlpha = state.ambientAlpha ?? 0.16;

    const w = img.width * scale;
    const h = img.height * scale;
    const breathPhase = Math.sin(timeSec * 2.15);
    const swayPhase = Math.sin(timeSec * 1.45);
    // Mass-conserving organic ribcage breath (feet anchored cleanly at y!)
    const breathScaleY = 1.0 + breathPhase * 0.014;
    const breathScaleX = 1.0 / breathScaleY;
    const leanRad = swayPhase * ((state.swayAmpDeg ?? 1.1) * Math.PI / 180);

    ctx.save();
    ctx.translate(x, y);

    // Grounded contact shadow ellipse under portrait feet
    const shGrad = ctx.createRadialGradient(0, -4 * scale, 2, 0, -4 * scale, w * 0.42);
    shGrad.addColorStop(0, "rgba(0,0,0,0.46)");
    shGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(0, -4 * scale, w * 0.42, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(leanRad);
    ctx.scale(breathScaleX, breathScaleY);

    // Soft backlit ambient rim halo behind the silhouette
    if (this.#tintCanvas && ambientAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = ambientAlpha * (0.85 + 0.15 * Math.sin(timeSec * 3.1));
      ctx.drawImage(this.#tintCanvas, -w * 0.515, -h * 1.012, w * 1.03, h * 1.024);
      ctx.restore();
    }

    // Crisp pointer/torch-reactive directional anime rim light edge
    if (this.#tintCanvas && rimAlpha > 0.01) {
      const offX = lightX * this.rimOffsetPx * scale;
      const offY = lightY * this.rimOffsetPx * scale;
      ctx.save();
      ctx.globalAlpha = rimAlpha;
      ctx.drawImage(this.#tintCanvas, -w * 0.5 + offX, -h + offY, w, h);
      // Secondary tighter specular rim kick
      ctx.globalAlpha = rimAlpha * 0.55;
      ctx.drawImage(this.#tintCanvas, -w * 0.5 + offX * 0.5, -h + offY * 0.5, w, h);
      ctx.restore();
    }

    // Cohesive sharp main character plate (no horizontal tearing!)
    ctx.globalAlpha = 1;
    ctx.drawImage(img, -w * 0.5, -h, w, h);

    ctx.restore();
  }
}
