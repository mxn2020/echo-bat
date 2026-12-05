import type { Group, InstancedMesh, Mesh, Object3D, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import type { Vec } from "../sim/types";
import type { BatParts } from "./meshes";

export interface View {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  bat: BatParts;
  posts: InstancedMesh;
  moths: Group[];
  exitMark: Mesh;
  ring: Mesh;
  fwd: Vec;
  dummy: Object3D;
  w: number;
  h: number;
  clock: number;
}
