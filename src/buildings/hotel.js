import * as THREE from 'three';

const WINDOW_COLOR = 0xaee4ff;
const FLOOR_HEIGHT = 2.4;
const WINDOW_SPACING = 2.4;

function addWindows(scene, obstacles, centerX, centerZ, halfW, halfD, floors) {
  const windowMat = new THREE.MeshStandardMaterial({
    color: WINDOW_COLOR,
    emissive: 0x2a6f8f,
    emissiveIntensity: 0.6,
    roughness: 0.4,
  });
  const windowGeo = new THREE.PlaneGeometry(0.9, 1.3);

  const colsX = Math.max(1, Math.floor((halfW * 2) / WINDOW_SPACING) - 1);
  const colsZ = Math.max(1, Math.floor((halfD * 2) / WINDOW_SPACING) - 1);

  for (let f = 0; f < floors; f++) {
    const y = FLOOR_HEIGHT * f + FLOOR_HEIGHT * 0.65;

    for (let c = 0; c < colsX; c++) {
      const x = centerX + (c - (colsX - 1) / 2) * WINDOW_SPACING;
      const front = new THREE.Mesh(windowGeo, windowMat);
      front.position.set(x, y, centerZ + halfD + 0.03);
      scene.add(front);
      const back = new THREE.Mesh(windowGeo, windowMat);
      back.position.set(x, y, centerZ - halfD - 0.03);
      back.rotation.y = Math.PI;
      scene.add(back);
    }

    for (let c = 0; c < colsZ; c++) {
      const z = centerZ + (c - (colsZ - 1) / 2) * WINDOW_SPACING;
      const right = new THREE.Mesh(windowGeo, windowMat);
      right.position.set(centerX + halfW + 0.03, y, z);
      right.rotation.y = Math.PI / 2;
      scene.add(right);
      const left = new THREE.Mesh(windowGeo, windowMat);
      left.position.set(centerX - halfW - 0.03, y, z);
      left.rotation.y = -Math.PI / 2;
      scene.add(left);
    }
  }
  void obstacles;
}

// A fancier hotel: a wide podium base topped by a slimmer setback tower with
// lit windows, an entrance canopy over the door, and a rooftop flag.
export function buildHotel(scene, loc, dx, dz, obstacles) {
  const podiumHeight = Math.min(4, loc.height * 0.22);
  const towerHeight = loc.height - podiumHeight;
  const towerWidth = loc.width * 0.72;
  const towerDepth = loc.depth * 0.72;

  const podiumMat = new THREE.MeshLambertMaterial({ color: 0xe9e4d8 });
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(loc.width, podiumHeight, loc.depth),
    podiumMat,
  );
  podium.position.set(loc.x, podiumHeight / 2, loc.z);
  podium.castShadow = true;
  podium.receiveShadow = true;
  scene.add(podium);
  obstacles.push(podium);

  const towerMat = new THREE.MeshLambertMaterial({ color: loc.color });
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(towerWidth, towerHeight, towerDepth),
    towerMat,
  );
  tower.position.set(loc.x, podiumHeight + towerHeight / 2, loc.z);
  tower.castShadow = true;
  tower.receiveShadow = true;
  scene.add(tower);
  obstacles.push(tower);

  // Roof cap, slightly wider than the tower for a ledge/cornice look.
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(towerWidth + 0.6, 0.5, towerDepth + 0.6),
    new THREE.MeshLambertMaterial({ color: 0x2b2b2f }),
  );
  roofCap.position.set(loc.x, podiumHeight + towerHeight + 0.25, loc.z);
  scene.add(roofCap);
  obstacles.push(roofCap);

  // Flagpole + flag on the roof.
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6),
    new THREE.MeshLambertMaterial({ color: 0xcccccc }),
  );
  pole.position.set(loc.x, podiumHeight + towerHeight + 0.5 + 1.1, loc.z);
  scene.add(pole);

  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.5),
    new THREE.MeshLambertMaterial({ color: 0xd62828, side: THREE.DoubleSide }),
  );
  flag.position.set(loc.x + 0.45, podiumHeight + towerHeight + 0.5 + 1.8, loc.z);
  scene.add(flag);

  const floors = Math.max(1, Math.floor(towerHeight / FLOOR_HEIGHT));
  addWindows(scene, obstacles, loc.x, loc.z, towerWidth / 2, towerDepth / 2, floors);

  // Entrance canopy over the door, in the gold accent color.
  const canopyDepth = 1.6;
  const canopyWidth = Math.min(loc.width * 0.5, 6);
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(
      dx !== 0 ? canopyDepth : canopyWidth,
      0.25,
      dx !== 0 ? canopyWidth : canopyDepth,
    ),
    new THREE.MeshLambertMaterial({ color: 0xc9a227 }),
  );
  canopy.position.set(
    loc.x + dx * (loc.width / 2 + canopyDepth / 2),
    3.1,
    loc.z + dz * (loc.depth / 2 + canopyDepth / 2),
  );
  scene.add(canopy);

  // Two support posts holding up the canopy's outer edge.
  const postMat = new THREE.MeshLambertMaterial({ color: 0xc9a227 });
  const postOffset = canopyWidth / 2 - 0.3;
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 6), postMat);
    const px = loc.x + dx * (loc.width / 2 + canopyDepth - 0.2) + (dx === 0 ? side * postOffset : 0);
    const pz = loc.z + dz * (loc.depth / 2 + canopyDepth - 0.2) + (dz === 0 ? side * postOffset : 0);
    post.position.set(px, 1.5, pz);
    scene.add(post);
  }
}
