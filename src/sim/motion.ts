import { outsideTube } from "./collide";
import { config } from "./config";
import { headingOf } from "./heading";
import { dist2 } from "./math";
import type { Level, Play, Vec } from "./types";
import type { Axes } from "../ui/input";

const stepFwd: Vec = { x: 0, y: 0, z: -1 };

export function createPlay(level: Level, best: number, flying: boolean): Play {
  const flight = config.flight;
  return {
    phase: flying ? "fly" : "ready",
    won: false,
    lives: flight.lives,
    score: 0,
    best,
    x: level.start.x,
    y: level.start.y,
    z: level.start.z,
    yaw: 0,
    pitch: 0,
    invuln: flying ? flight.spawnGrace : 0,
    echo: flight.pingHold,
    pingCd: 0,
    moths: level.moths.map((moth) => ({
      x: moth.x,
      y: moth.y,
      z: moth.z,
      taken: false,
    })),
    wantsReset: false,
    pinged: false,
    picked: false,
    hurt: false,
  };
}

export function updatePlay(play: Play, level: Level, axes: Axes, dt: number): void {
  play.pinged = false;
  play.picked = false;
  play.hurt = false;
  play.wantsReset = false;
  const phase = play.phase;
  const nudged = Math.abs(axes.x) > 0.4 || Math.abs(axes.y) > 0.4;
  if (phase === "ready" && (axes.go || nudged)) {
    play.phase = "fly";
    play.invuln = config.flight.spawnGrace;
  } else if (axes.go && phase === "done") {
    play.wantsReset = true;
    return;
  }
  cool(play, dt);
  if (axes.ping && tryPing(play)) {
    play.pinged = true;
  }
  if (play.phase !== "fly") {
    return;
  }
  steer(play, axes, dt);
  fly(play, level, dt);
}

function cool(play: Play, dt: number): void {
  play.echo = Math.max(0, play.echo - dt);
  play.pingCd = Math.max(0, play.pingCd - dt);
  play.invuln = Math.max(0, play.invuln - dt);
}

function tryPing(play: Play): boolean {
  if (play.pingCd > 0) {
    return false;
  }
  play.echo = config.flight.pingHold;
  play.pingCd = config.flight.pingGap;
  return true;
}

function steer(play: Play, axes: Axes, dt: number): void {
  const flight = config.flight;
  play.yaw += axes.x * flight.yawRate * dt;
  play.pitch += axes.y * flight.pitchRate * dt;
  if (play.pitch > flight.pitchMax) {
    play.pitch = flight.pitchMax;
  }
  if (play.pitch < -flight.pitchMax) {
    play.pitch = -flight.pitchMax;
  }
}

function fly(play: Play, level: Level, dt: number): void {
  headingOf(play.yaw, play.pitch, stepFwd);
  const flight = config.flight;
  const step = flight.speed * dt;
  const nx = play.x + stepFwd.x * step;
  const ny = play.y + stepFwd.y * step;
  const nz = play.z + stepFwd.z * step;
  let hit = false;
  if (outsideTube(level.points, level.halfWidth, nx, play.z, flight.radius)) {
    hit = true;
  } else {
    play.x = nx;
  }
  if (outsideTube(level.points, level.halfWidth, play.x, nz, flight.radius)) {
    hit = true;
  } else {
    play.z = nz;
  }
  const y0 = level.floor + flight.radius;
  const y1 = level.ceil - flight.radius;
  if (ny < y0) {
    play.y = y0;
  } else if (ny > y1) {
    play.y = y1;
  } else {
    play.y = ny;
  }
  if (hit) {
    hurt(play);
  }
  if (play.phase !== "fly") {
    return;
  }
  collect(play, flight.collect);
  const reach = flight.exitReach;
  const end = level.exit;
  if (dist2(play.x, play.y, play.z, end.x, end.y, end.z) <= reach * reach) {
    play.phase = "done";
    play.won = true;
  }
}

function collect(play: Play, reach: number): void {
  const r2 = reach * reach;
  for (const moth of play.moths) {
    if (moth.taken) {
      continue;
    }
    if (dist2(play.x, play.y, play.z, moth.x, moth.y, moth.z) <= r2) {
      moth.taken = true;
      play.score += 1;
      play.picked = true;
    }
  }
}

function hurt(play: Play): void {
  if (play.invuln > 0) {
    return;
  }
  play.lives -= 1;
  play.invuln = config.flight.invuln;
  play.hurt = true;
  if (play.lives <= 0) {
    play.phase = "done";
    play.won = false;
  }
}
