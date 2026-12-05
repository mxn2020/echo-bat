import {
  AmbientLight,
  Color,
  HemisphereLight,
  Object3D,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { config } from "../sim/config";
import { headingOf } from "../sim/heading";
import type { Level, Play } from "../sim/types";
import { createBat, createExit, createMoth, createPosts, createRing } from "./meshes";
import { reveal } from "./reveal";
import type { View } from "./types";

export function makeView(canvas: HTMLCanvasElement, level: Level): View {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  scene.background = new Color(0x07080c);
  scene.add(new AmbientLight(0x141820, 0.5));
  scene.add(new HemisphereLight(0x3a4a60, 0x05060a, 0.28));
  const camera = new PerspectiveCamera(62, 1, 0.08, 80);
  const bat = createBat();
  scene.add(bat.root);
  const posts = createPosts(level.posts.length);
  scene.add(posts);
  const moths = level.moths.map(() => createMoth());
  for (const moth of moths) {
    scene.add(moth);
  }
  const exitMark = createExit();
  scene.add(exitMark);
  const ring = createRing();
  scene.add(ring);
  return {
    renderer,
    scene,
    camera,
    bat,
    posts,
    moths,
    exitMark,
    ring,
    fwd: { x: 0, y: 0, z: -1 },
    dummy: new Object3D(),
    w: 0,
    h: 0,
    clock: 0,
  };
}

export function resize(view: View): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w === view.w && h === view.h) {
    return;
  }
  view.w = w;
  view.h = h;
  view.camera.aspect = w / Math.max(1, h);
  view.camera.updateProjectionMatrix();
  view.renderer.setSize(w, h, false);
}

export function paint(view: View, play: Play, level: Level, dt: number): void {
  view.clock += dt;
  headingOf(play.yaw, play.pitch, view.fwd);
  placeBat(view, play);
  placeCam(view, play);
  reveal(view, play, level);
  view.renderer.render(view.scene, view.camera);
}

function placeBat(view: View, play: Play): void {
  const root = view.bat.root;
  root.position.set(play.x, play.y, play.z);
  root.rotation.x = 0;
  root.rotation.z = 0;
  root.rotation.y = -play.yaw;
  view.bat.body.rotation.y = 0;
  view.bat.body.rotation.z = 0;
  view.bat.body.rotation.x = play.pitch;
  // Wing flap uses time, not yaw.
  const flap = Math.sin(view.clock * 14) * 0.5;
  view.bat.wingL.rotation.z = flap;
  view.bat.wingR.rotation.z = -flap;
  const hurting = play.invuln > 0 && play.invuln <= config.flight.invuln;
  const blink = hurting && Math.floor(view.clock * 10) % 2 === 0;
  view.bat.body.visible = !blink;
}

function placeCam(view: View, play: Play): void {
  const back = config.flight.camBack;
  const lift = config.flight.camLift;
  const fwd = view.fwd;
  view.camera.position.set(
    play.x - fwd.x * back,
    play.y - fwd.y * back + lift,
    play.z - fwd.z * back,
  );
  view.camera.lookAt(play.x, play.y, play.z);
}
