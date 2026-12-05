export interface Vec {
  x: number;
  y: number;
  z: number;
}

export interface Xz {
  x: number;
  z: number;
}

export interface Post {
  x: number;
  y: number;
  z: number;
}

export interface MothSpot {
  x: number;
  y: number;
  z: number;
}

export interface Moth extends MothSpot {
  taken: boolean;
}

export interface Level {
  floor: number;
  ceil: number;
  halfWidth: number;
  points: Xz[];
  posts: Post[];
  moths: MothSpot[];
  start: Vec;
  exit: Vec;
}

export type Phase = "ready" | "fly" | "done";

export interface Play {
  phase: Phase;
  won: boolean;
  lives: number;
  score: number;
  best: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  invuln: number;
  echo: number;
  pingCd: number;
  moths: Moth[];
  wantsReset: boolean;
  pinged: boolean;
  picked: boolean;
  hurt: boolean;
}

export interface SaveData {
  version: number;
  best: number;
  runs: number;
}

export const SAVE_VERSION = 1;
