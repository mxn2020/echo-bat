import type { Vec } from "./types";

// Sole sin/cos of yaw and pitch.
// yaw 0, pitch 0 → (0, 0, -1). Positive yaw turns toward +x.
// The bat mesh uses rotation.y = -yaw and child rotation.x = pitch.
export function headingOf(yaw: number, pitch: number, out: Vec): void {
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);
  out.x = sy * cp;
  out.y = sp;
  out.z = -cy * cp;
}
