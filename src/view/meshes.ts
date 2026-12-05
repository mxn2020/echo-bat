import {
  BoxGeometry,
  ConeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PointLight,
  SphereGeometry,
  TorusGeometry,
} from "three";

export interface BatParts {
  root: Group;
  body: Group;
  wingL: Mesh;
  wingR: Mesh;
  glow: PointLight;
}

const bodyMat = new MeshStandardMaterial({
  color: 0x4a3348,
  roughness: 0.8,
  emissive: 0x2a1520,
  emissiveIntensity: 0.55,
});

const wingMat = new MeshStandardMaterial({
  color: 0x2c2230,
  roughness: 0.7,
  emissive: 0x140810,
  emissiveIntensity: 0.35,
});

const noseMat = new MeshStandardMaterial({
  color: 0xd2b48a,
  roughness: 0.6,
  emissive: 0x5a4030,
  emissiveIntensity: 0.25,
});

const mothBody = new MeshStandardMaterial({
  color: 0xfff6d2,
  emissive: 0xffe08a,
  emissiveIntensity: 0.95,
  roughness: 0.4,
});

const mothWing = new MeshStandardMaterial({
  color: 0xf4f4f8,
  emissive: 0xdedeff,
  emissiveIntensity: 0.55,
  roughness: 0.5,
});

export function createBat(): BatParts {
  const root = new Group();
  root.rotation.order = "YXZ";
  const body = new Group();
  root.add(body);
  const torso = new Mesh(new SphereGeometry(0.28, 12, 8), bodyMat);
  torso.scale.set(0.85, 0.7, 1.35);
  body.add(torso);
  const nose = new Mesh(new BoxGeometry(0.12, 0.1, 0.36), noseMat);
  nose.position.set(0, 0.02, -0.48);
  body.add(nose);
  const earGeo = new ConeGeometry(0.07, 0.2, 5);
  const earL = new Mesh(earGeo, bodyMat);
  earL.position.set(-0.12, 0.24, -0.08);
  body.add(earL);
  const earR = new Mesh(earGeo, bodyMat);
  earR.position.set(0.12, 0.24, -0.08);
  body.add(earR);
  const wingGeo = new BoxGeometry(0.72, 0.05, 0.32);
  const wingL = new Mesh(wingGeo, wingMat);
  wingL.position.set(-0.58, 0, 0.02);
  body.add(wingL);
  const wingR = new Mesh(wingGeo, wingMat);
  wingR.position.set(0.58, 0, 0.02);
  body.add(wingR);
  const glow = new PointLight(0xffe2b0, 0.4, 14, 2);
  glow.position.set(0, 0.05, -0.2);
  root.add(glow);
  return { root, body, wingL, wingR, glow };
}

export function createMoth(): Group {
  const group = new Group();
  const body = new Mesh(new SphereGeometry(0.2, 8, 6), mothBody);
  body.scale.set(0.7, 0.55, 1.3);
  group.add(body);
  const geo = new BoxGeometry(0.42, 0.03, 0.2);
  const left = new Mesh(geo, mothWing);
  left.position.set(-0.28, 0, 0);
  group.add(left);
  const right = new Mesh(geo, mothWing);
  right.position.set(0.28, 0, 0);
  group.add(right);
  return group;
}

export function createPosts(count: number): InstancedMesh {
  const geo = new BoxGeometry(0.26, 1.7, 0.26);
  const mat = new MeshStandardMaterial({
    color: 0xf0e2c4,
    emissive: 0xffbf6a,
    emissiveIntensity: 0.9,
    roughness: 0.45,
  });
  const mesh = new InstancedMesh(geo, mat, Math.max(1, count));
  mesh.frustumCulled = false;
  mesh.count = count;
  return mesh;
}

export function createExit(): Mesh {
  const mat = new MeshStandardMaterial({
    color: 0xffe08a,
    emissive: 0xffb020,
    emissiveIntensity: 1,
    roughness: 0.35,
  });
  return new Mesh(new OctahedronGeometry(0.42, 0), mat);
}

export function createRing(): Mesh {
  const mat = new MeshBasicMaterial({
    color: 0xd5e8ff,
    transparent: true,
    opacity: 0.4,
  });
  const mesh = new Mesh(new TorusGeometry(1, 0.03, 8, 28), mat);
  // Lays the ring flat in XZ. Not a heading.
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}
