// src/systems/flowFieldAndPool.js
// Blood Lotus: Siam v2.0 — 64px BFS Flow-Field + Zero-GC Object Pool

export class FlowField {
  /**
   * @param {number} worldWidth - ความกว้างแผนที่ (เช่น 2400 หรือ 2600)
   * @param {number} worldHeight - ความสูงแผนที่ (เช่น 1800 หรือ 1200)
   * @param {number} cellSize - ค่าเริ่มต้น 64px
   */
  constructor(worldWidth, worldHeight, cellSize = 64) {
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.cellSize = cellSize;
    this.cols = Math.ceil(worldWidth / cellSize);
    this.rows = Math.ceil(worldHeight / cellSize);
    this.size = this.cols * this.rows;

    this.blocked = new Uint8Array(this.size);
    this.dist = new Int16Array(this.size);
    this.dirX = new Float32Array(this.size);
    this.dirY = new Float32Array(this.size);
    this.queue = new Int32Array(this.size); // buffer คิวคงที่ ไม่สร้าง Array ใหม่ตอน recompute

    this.recomputeIntervalSec = 0.16;
    this.timer = 0;
    this.lastTargetCell = -1;
    this._vecOut = { x: 0, y: 0 };
  }

  idx(col, row) {
    return row * this.cols + col;
  }

  inBounds(col, row) {
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
  }

  clearObstacles() {
    this.blocked.fill(0);
    this.lastTargetCell = -1;
  }

  /**
   * มาร์กสิ่งกีดขวางรูปสี่เหลี่ยม (top-left x, y + width, height)
   */
  markRectObstacle(x, y, width, height, padding = 8) {
    const c0 = Math.max(0, Math.floor((x - padding) / this.cellSize));
    const r0 = Math.max(0, Math.floor((y - padding) / this.cellSize));
    const c1 = Math.min(this.cols - 1, Math.floor((x + width + padding) / this.cellSize));
    const r1 = Math.min(this.rows - 1, Math.floor((y + height + padding) / this.cellSize));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        this.blocked[this.idx(c, r)] = 1;
      }
    }
    this.lastTargetCell = -1;
  }

  /**
   * Compatibility helper สำหรับ stages.js walls (center-based) และ pillars
   */
  buildGrid(walls = [], pillars = []) {
    this.clearObstacles();
    for (const w of walls) {
      this.markRectObstacle(w.x - w.w * 0.5, w.y - w.h * 0.5, w.w, w.h, 14);
    }
    for (const p of pillars) {
      const r = p.r || 32;
      this.markRectObstacle(p.x - r, p.y - r, r * 2, r * 2, 12);
    }
  }

  /**
   * เรียกใน update() — จะคำนวณ BFS ใหม่จริงทุก 0.16s เพื่อประหยัด CPU
   */
  update(dtSec, targetX, targetY) {
    this.timer += dtSec;
    if (this.timer < this.recomputeIntervalSec) return false;
    this.timer = 0;
    this.compute(targetX, targetY);
    return true;
  }

  findNearestWalkable(col, row) {
    const clampedC = Math.max(0, Math.min(this.cols - 1, col));
    const clampedR = Math.max(0, Math.min(this.rows - 1, row));
    if (!this.blocked[this.idx(clampedC, clampedR)]) return [clampedC, clampedR];

    for (let rad = 1; rad <= 3; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = clampedC + dc;
          const nr = clampedR + dr;
          if (this.inBounds(nc, nr) && !this.blocked[this.idx(nc, nr)]) {
            return [nc, nr];
          }
        }
      }
    }
    return [clampedC, clampedR];
  }

  compute(targetX, targetY) {
    const rawC = Math.floor(targetX / this.cellSize);
    const rawR = Math.floor(targetY / this.cellSize);
    const [tc, tr] = this.findNearestWalkable(rawC, rawR);
    const startIdx = this.idx(tc, tr);
    if (startIdx === this.lastTargetCell) return;
    this.lastTargetCell = startIdx;

    this.dist.fill(-1);
    this.dirX.fill(0);
    this.dirY.fill(0);

    let head = 0;
    let tail = 0;
    this.dist[startIdx] = 0;
    this.queue[tail++] = startIdx;

    const dcs = [1, -1, 0, 0];
    const drs = [0, 0, 1, -1];

    while (head < tail) {
      const cur = this.queue[head++];
      const curC = cur % this.cols;
      const curR = (cur - curC) / this.cols;
      const nextDist = this.dist[cur] + 1;

      for (let i = 0; i < 4; i++) {
        const nc = curC + dcs[i];
        const nr = curR + drs[i];
        if (!this.inBounds(nc, nr)) continue;
        const ni = this.idx(nc, nr);
        if (this.blocked[ni] || this.dist[ni] !== -1) continue;
        this.dist[ni] = nextDist;
        this.queue[tail++] = ni;
      }
    }

    // 8-neighbor gradient vectors with diagonal corner guard
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const i = this.idx(c, r);
        if (this.blocked[i] || this.dist[i] <= 0) continue;

        let bestDist = this.dist[i];
        let bx = 0;
        let by = 0;

        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nc = c + dc;
            const nr = r + dr;
            if (!this.inBounds(nc, nr)) continue;
            if (dr !== 0 && dc !== 0) {
              if (this.blocked[this.idx(nc, r)] || this.blocked[this.idx(c, nr)]) continue;
            }
            const nd = this.dist[this.idx(nc, nr)];
            if (nd !== -1 && nd < bestDist) {
              bestDist = nd;
              bx = dc;
              by = dr;
            }
          }
        }

        const len = Math.hypot(bx, by);
        if (len > 0) {
          this.dirX[i] = bx / len;
          this.dirY[i] = by / len;
        }
      }
    }
  }

  recompute(targetX, targetY) {
    this.compute(targetX, targetY);
  }

  /**
   * คืนเวกเตอร์ทิศทางที่ปรับแล้ว (เขียนทับลง out object เพื่อลดการสร้าง Object ใหม่)
   */
  getDirection(worldX, worldY, out = this._vecOut) {
    const c = Math.max(0, Math.min(this.cols - 1, Math.floor(worldX / this.cellSize)));
    const r = Math.max(0, Math.min(this.rows - 1, Math.floor(worldY / this.cellSize)));
    const i = this.idx(c, r);
    out.x = this.dirX[i];
    out.y = this.dirY[i];
    return out;
  }

  getVector(worldX, worldY, targetX, targetY) {
    const out = this.getDirection(worldX, worldY, this._vecOut);
    if (out.x !== 0 || out.y !== 0) return out;
    const dx = targetX - worldX;
    const dy = targetY - worldY;
    const len = Math.hypot(dx, dy) || 1;
    out.x = dx / len;
    out.y = dy / len;
    return out;
  }
}

/**
 * Object Pool น้ำหนักเบาสำหรับรีไซเคิล Sprite มอนสเตอร์และกระสุนใน Phaser 3
 */
export class ObjectPool {
  constructor(factoryFn, { initialSize = 0, maxSize = 250, onAcquire, onRelease } = {}) {
    this.factoryFn = factoryFn;
    this.maxSize = maxSize;
    this.onAcquire = onAcquire;
    this.onRelease = onRelease;
    this.inactive = [];
    this.active = new Set();

    for (let i = 0; i < initialSize; i++) {
      const obj = this.factoryFn();
      this._deactivate(obj);
      this.inactive.push(obj);
    }
  }

  _deactivate(obj) {
    obj.setActive?.(false);
    obj.setVisible?.(false);
    if (obj.body) obj.body.enable = false;
  }

  _activate(obj) {
    obj.setActive?.(true);
    obj.setVisible?.(true);
    if (obj.body) obj.body.enable = true;
  }

  acquire(initData) {
    let obj = this.inactive.pop();
    if (!obj) {
      if (this.active.size >= this.maxSize) return null;
      obj = this.factoryFn();
    }
    this._activate(obj);
    this.active.add(obj);
    this.onAcquire?.(obj, initData);
    return obj;
  }

  release(obj) {
    if (!obj || !this.active.has(obj)) return;
    this.active.delete(obj);
    this.onRelease?.(obj);
    this._deactivate(obj);
    this.inactive.push(obj);
  }

  releaseAll() {
    for (const obj of Array.from(this.active)) {
      this.release(obj);
    }
  }
}
