// Coarse Grid BFS Flow-Field for 60 FPS Swarm Pathfinding Around Obstacles

export class FlowField {
  constructor(worldW, worldH, cellSize = 50) {
    this.cellSize = cellSize;
    this.cols = Math.ceil(worldW / cellSize);
    this.rows = Math.ceil(worldH / cellSize);
    const total = this.cols * this.rows;
    this.blocked = new Uint8Array(total);
    this.dist = new Int32Array(total);
    this.queue = new Int32Array(total);
    this.dirX = new Float32Array(total);
    this.dirY = new Float32Array(total);
    this.lastTargetCell = -1;
  }

  buildGrid(walls = [], pillars = []) {
    this.blocked.fill(0);
    const cs = this.cellSize;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cx = (c + 0.5) * cs;
        const cy = (r + 0.5) * cs;
        let isBlocked = false;

        for (const w of walls) {
          if (
            cx >= w.x - w.w * 0.5 - 16 &&
            cx <= w.x + w.w * 0.5 + 16 &&
            cy >= w.y - w.h * 0.5 - 16 &&
            cy <= w.y + w.h * 0.5 + 16
          ) {
            isBlocked = true;
            break;
          }
        }
        if (!isBlocked) {
          for (const p of pillars) {
            if (Math.hypot(cx - p.x, cy - p.y) <= p.r + 18) {
              isBlocked = true;
              break;
            }
          }
        }
        this.blocked[r * this.cols + c] = isBlocked ? 1 : 0;
      }
    }
    this.lastTargetCell = -1;
  }

  recompute(targetX, targetY) {
    const tc = Math.max(0, Math.min(this.cols - 1, Math.floor(targetX / this.cellSize)));
    const tr = Math.max(0, Math.min(this.rows - 1, Math.floor(targetY / this.cellSize)));
    const targetIdx = tr * this.cols + tc;
    if (targetIdx === this.lastTargetCell) return;
    this.lastTargetCell = targetIdx;

    const total = this.cols * this.rows;
    this.dist.fill(-1);
    this.dist[targetIdx] = 0;

    let head = 0;
    let tail = 0;
    this.queue[tail++] = targetIdx;

    const cols = this.cols;
    const rows = this.rows;

    while (head < tail) {
      const idx = this.queue[head++];
      const d = this.dist[idx] + 1;
      const r = (idx / cols) | 0;
      const c = idx - r * cols;

      if (c > 0) {
        const n = idx - 1;
        if (!this.blocked[n] && this.dist[n] === -1) { this.dist[n] = d; this.queue[tail++] = n; }
      }
      if (c < cols - 1) {
        const n = idx + 1;
        if (!this.blocked[n] && this.dist[n] === -1) { this.dist[n] = d; this.queue[tail++] = n; }
      }
      if (r > 0) {
        const n = idx - cols;
        if (!this.blocked[n] && this.dist[n] === -1) { this.dist[n] = d; this.queue[tail++] = n; }
      }
      if (r < rows - 1) {
        const n = idx + cols;
        if (!this.blocked[n] && this.dist[n] === -1) { this.dist[n] = d; this.queue[tail++] = n; }
      }
    }

    // Compute smooth 8-neighbor gradient vectors
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (this.blocked[idx] || this.dist[idx] <= 0) {
          this.dirX[idx] = 0;
          this.dirY[idx] = 0;
          continue;
        }
        let bestD = this.dist[idx];
        let vx = 0;
        let vy = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            // Avoid corner clipping through blocked diagonals
            if (dr !== 0 && dc !== 0) {
              if (this.blocked[r * cols + nc] || this.blocked[nr * cols + c]) continue;
            }
            const nd = this.dist[nr * cols + nc];
            if (nd !== -1 && nd < bestD) {
              bestD = nd;
              vx = dc;
              vy = dr;
            }
          }
        }
        const len = Math.hypot(vx, vy);
        this.dirX[idx] = len > 0 ? vx / len : 0;
        this.dirY[idx] = len > 0 ? vy / len : 0;
      }
    }
  }

  getVector(x, y, targetX, targetY) {
    const c = Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.cellSize)));
    const r = Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.cellSize)));
    const idx = r * this.cols + c;

    const fx = this.dirX[idx];
    const fy = this.dirY[idx];
    if (fx !== 0 || fy !== 0) {
      return { x: fx, y: fy };
    }
    const dx = targetX - x;
    const dy = targetY - y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  }
}
