import { config } from "./config";
import { outsideTube } from "./collide";
import type { Level, MothSpot, Post, Vec, Xz } from "./types";

export function buildLevel(): Level {
  const cave = config.cave;
  const flight = config.flight;
  if (cave.points.length < 2) {
    throw new Error("cave needs a path");
  }
  const points = cave.points.map((row) => pair(row, "point"));
  const half = cave.halfWidth;
  const mid = (cave.floor + cave.ceil) * 0.5;
  const startXz = pair(cave.start, "start");
  const exitXz = pair(cave.exit, "exit");
  const start: Vec = { x: startXz.x, y: mid, z: startXz.z };
  const exit: Vec = { x: exitXz.x, y: mid, z: exitXz.z };
  if (outsideTube(points, half, start.x, start.z, flight.radius)) {
    throw new Error("start outside");
  }
  if (outsideTube(points, half, exit.x, exit.z, flight.radius)) {
    throw new Error("exit outside");
  }
  const moths = cave.moths.map((row) => mothAt(row, mid));
  for (const moth of moths) {
    if (moth.y <= cave.floor || moth.y >= cave.ceil) {
      throw new Error("moth height");
    }
    if (outsideTube(points, half, moth.x, moth.z, 1)) {
      throw new Error("moth outside");
    }
  }
  const posts: Post[] = [];
  for (let i = 1; i < points.length; i += 1) {
    addEdgePosts(points[i - 1], points[i], half, cave.postGap, cave.postInset, mid, posts);
  }
  return {
    floor: cave.floor,
    ceil: cave.ceil,
    halfWidth: half,
    points,
    posts,
    moths,
    start,
    exit,
  };
}

function pair(row: number[], name: string): Xz {
  if (row.length < 2) {
    throw new Error(name);
  }
  return { x: row[0], z: row[1] };
}

function mothAt(row: number[], mid: number): MothSpot {
  if (row.length < 3) {
    throw new Error("moth");
  }
  return { x: row[0], y: mid + row[2], z: row[1] };
}

function addEdgePosts(
  a: Xz,
  b: Xz,
  half: number,
  gap: number,
  inset: number,
  y: number,
  posts: Post[],
): void {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.001) {
    return;
  }
  const sx = dx / len;
  const sz = dz / len;
  // right = forward × up = (-fwd.z, 0, fwd.x). fwd (0,0,-1) → right (1,0,0).
  const rx = -sz;
  const rz = sx;
  const steps = Math.max(1, Math.round(len / gap));
  const reach = half - inset;
  for (let i = 0; i < steps; i += 1) {
    const t = i / steps;
    const x = a.x + sx * len * t;
    const z = a.z + sz * len * t;
    const ox = rx * reach;
    const oz = rz * reach;
    posts.push({ x: x + ox, y, z: z + oz });
    posts.push({ x: x - ox, y, z: z - oz });
  }
}
