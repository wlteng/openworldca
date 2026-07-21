import * as THREE from 'three';

const LEG_H = 0.8;
const TORSO_H = 0.7;
const TORSO_W = 0.5;
const TORSO_D = 0.3;
const HEAD_S = 0.45;
const ARM_H = 0.65;
const ARM_W = 0.22;
const LIMB_W = 0.22;

function limb(width, height, depth, color) {
  // Pivot sits at the joint (hip/shoulder); the mesh hangs below it so
  // rotating the pivot swings the limb like a hinge.
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshLambertMaterial({ color }),
  );
  mesh.position.y = -height / 2;
  mesh.castShadow = true;
  pivot.add(mesh);
  return pivot;
}

export function createCharacter({
  shirt = 0x3a86ff,
  pants = 0x22333b,
  skin = 0xf1c27d,
} = {}) {
  const group = new THREE.Group();

  const legL = limb(LIMB_W, LEG_H, LIMB_W, pants);
  const legR = limb(LIMB_W, LEG_H, LIMB_W, pants);
  legL.position.set(-0.13, LEG_H, 0);
  legR.position.set(0.13, LEG_H, 0);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(TORSO_W, TORSO_H, TORSO_D),
    new THREE.MeshLambertMaterial({ color: shirt }),
  );
  torso.position.set(0, LEG_H + TORSO_H / 2, 0);
  torso.castShadow = true;

  const shoulderY = LEG_H + TORSO_H - 0.08;
  const armL = limb(ARM_W, ARM_H, ARM_W, shirt);
  const armR = limb(ARM_W, ARM_H, ARM_W, shirt);
  armL.position.set(-(TORSO_W / 2 + ARM_W / 2), shoulderY, 0);
  armR.position.set(TORSO_W / 2 + ARM_W / 2, shoulderY, 0);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(HEAD_S, HEAD_S, HEAD_S),
    new THREE.MeshLambertMaterial({ color: skin }),
  );
  head.position.set(0, LEG_H + TORSO_H + HEAD_S / 2, 0);
  head.castShadow = true;

  group.add(legL, legR, torso, armL, armR, head);

  return { group, legL, legR, armL, armR, torso, head, height: LEG_H + TORSO_H + HEAD_S };
}
