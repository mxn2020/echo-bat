import { MeshBasicMaterial } from "three";
import { config } from "../sim/config";
import { dist2 } from "../sim/math";
import type { Level, Play } from "../sim/types";
import type { View } from "./types";

// Math.sin here is a bob, not a heading.
export function reveal(view: View, play: Play, level: Level): void {
  const echo = play.echo > 0;
  view.posts.visible = echo;
  view.ring.visible = echo;
  view.bat.glow.intensity = echo ? 2.4 : 0.35;
  if (!echo) {
    hideQuiet(view);
    return;
  }
  const r2 = config.flight.pingRadius * config.flight.pingRadius;
  showPosts(view, play, level, r2);
  showMoths(view, play, r2);
  const end = level.exit;
  const exitOn = dist2(play.x, play.y, play.z, end.x, end.y, end.z) <= r2;
  view.exitMark.visible = exitOn;
  const bob = Math.sin(view.clock * 2) * 0.12;
  view.exitMark.position.set(end.x, end.y + bob, end.z);
  const hold = config.flight.pingHold;
  const k = Math.min(1, Math.max(0, 1 - play.echo / hold));
  view.ring.position.set(play.x, play.y, play.z);
  view.ring.scale.setScalar(0.35 + k * config.flight.pingRadius);
  const mat = view.ring.material;
  if (mat instanceof MeshBasicMaterial) {
    mat.opacity = 0.45 * (1 - k);
  }
}

function hideQuiet(view: View): void {
  for (const moth of view.moths) {
    moth.visible = false;
  }
  view.exitMark.visible = false;
}

function showPosts(view: View, play: Play, level: Level, r2: number): void {
  const posts = level.posts;
  for (let i = 0; i < posts.length; i += 1) {
    const post = posts[i];
    const on = dist2(play.x, play.y, play.z, post.x, post.y, post.z) <= r2;
    view.dummy.position.set(post.x, post.y, post.z);
    view.dummy.scale.setScalar(on ? 1 : 0.0001);
    view.dummy.rotation.set(0, 0, 0);
    view.dummy.updateMatrix();
    view.posts.setMatrixAt(i, view.dummy.matrix);
  }
  view.posts.instanceMatrix.needsUpdate = true;
}

function showMoths(view: View, play: Play, r2: number): void {
  for (let i = 0; i < play.moths.length; i += 1) {
    const moth = play.moths[i];
    const mesh = view.moths[i];
    const on = !moth.taken && dist2(play.x, play.y, play.z, moth.x, moth.y, moth.z) <= r2;
    mesh.visible = on;
    if (!on) {
      continue;
    }
    const bob = Math.sin(view.clock * 3 + i) * 0.16;
    mesh.position.set(moth.x, moth.y + bob, moth.z);
  }
}
