import type { Xz } from "./types";

export function tubeDist(points: Xz[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 1; i < points.length; i += 1) {
    const d = distPointSeg(x, z, points[i - 1], points[i]);
    if (d < best) {
      best = d;
    }
  }
  return best;
}

export function outsideTube(points: Xz[], halfWidth: number, x: number, z: number, radius: number): boolean {
  return tubeDist(points, x, z) + radius >= halfWidth;
}

function distPointSeg(px: number, pz: number, a: Xz, b: Xz): number {
  const abx = b.x - a.x;
  const abz = b.z - a.z;
  const apx = px - a.x;
  const apz = pz - a.z;
  const ab2 = abx * abx + abz * abz;
  let t = 0;
  if (ab2 > 0) {
    t = (apx * abx + apz * abz) / ab2;
  }
  if (t < 0) {
    t = 0;
  }
  if (t > 1) {
    t = 1;
  }
  const dx = px - (a.x + abx * t);
  const dz = pz - (a.z + abz * t);
  return Math.hypot(dx, dz);
}
