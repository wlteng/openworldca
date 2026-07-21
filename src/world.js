import * as THREE from 'three';
import { LOCATIONS } from './locations.js';
import { buildHotel } from './buildings/hotel.js';

const CITY_HALF_SIZE = 60; // outer wall boundary (meters from center)
const ROAD_WIDTH = 8;

function makeLabelSprite(text) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const scale = 2;
  canvas.width = 512 * scale;
  canvas.height = 128 * scale;
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(20,20,25,0.85)';
  ctx.roundRect ? ctx.roundRect(0, 0, 512, 128, 16) : ctx.rect(0, 0, 512, 128);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: true, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(6, 1.5, 1);
  return sprite;
}

function doorOffset(loc) {
  // Returns { dx, dz } unit direction the door faces, pointing outward from the building.
  switch (loc.door) {
    case 'north': return { dx: 0, dz: -1 };
    case 'south': return { dx: 0, dz: 1 };
    case 'east': return { dx: 1, dz: 0 };
    case 'west': return { dx: -1, dz: 0 };
    default: return { dx: 0, dz: 1 };
  }
}

export function buildWorld(scene) {
  const colliders = []; // { minX, maxX, minZ, maxZ }
  const entrances = []; // { id, name, url, x, z, faceX, faceZ }
  const obstacles = []; // meshes the third-person camera should not clip through

  // Ground
  const groundGeo = new THREE.PlaneGeometry(CITY_HALF_SIZE * 2 + 20, CITY_HALF_SIZE * 2 + 20);
  const groundMat = new THREE.MeshLambertMaterial({ color: 0x4c7f3f });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Road grid: a cross of roads plus a perimeter road
  const roadMat = new THREE.MeshLambertMaterial({ color: 0x2b2b2f });
  const roadY = 0.01;
  const roads = [
    // main cross
    { w: CITY_HALF_SIZE * 2, d: ROAD_WIDTH, x: 0, z: 0 },
    { w: ROAD_WIDTH, d: CITY_HALF_SIZE * 2, x: 0, z: 0 },
    // perimeter ring approximated with 4 strips
    { w: CITY_HALF_SIZE * 2, d: ROAD_WIDTH, x: 0, z: -CITY_HALF_SIZE + ROAD_WIDTH / 2 },
    { w: CITY_HALF_SIZE * 2, d: ROAD_WIDTH, x: 0, z: CITY_HALF_SIZE - ROAD_WIDTH / 2 },
    { w: ROAD_WIDTH, d: CITY_HALF_SIZE * 2, x: -CITY_HALF_SIZE + ROAD_WIDTH / 2, z: 0 },
    { w: ROAD_WIDTH, d: CITY_HALF_SIZE * 2, x: CITY_HALF_SIZE - ROAD_WIDTH / 2, z: 0 },
  ];
  for (const r of roads) {
    const geo = new THREE.PlaneGeometry(r.w, r.d);
    const mesh = new THREE.Mesh(geo, roadMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(r.x, roadY, r.z);
    scene.add(mesh);
  }

  // Boundary wall so the player can't wander off into the void
  const wallHeight = 6;
  const wallMat = new THREE.MeshLambertMaterial({ color: 0x8d8d99 });
  const wallThickness = 1;
  const wallSpecs = [
    { w: CITY_HALF_SIZE * 2 + wallThickness * 2, d: wallThickness, x: 0, z: -CITY_HALF_SIZE },
    { w: CITY_HALF_SIZE * 2 + wallThickness * 2, d: wallThickness, x: 0, z: CITY_HALF_SIZE },
    { w: wallThickness, d: CITY_HALF_SIZE * 2, x: -CITY_HALF_SIZE, z: 0 },
    { w: wallThickness, d: CITY_HALF_SIZE * 2, x: CITY_HALF_SIZE, z: 0 },
  ];
  for (const w of wallSpecs) {
    const geo = new THREE.BoxGeometry(w.w, wallHeight, w.d);
    const mesh = new THREE.Mesh(geo, wallMat);
    mesh.position.set(w.x, wallHeight / 2, w.z);
    scene.add(mesh);
    obstacles.push(mesh);
    colliders.push({
      minX: w.x - w.w / 2, maxX: w.x + w.w / 2,
      minZ: w.z - w.d / 2, maxZ: w.z + w.d / 2,
    });
  }

  // Buildings
  for (const loc of LOCATIONS) {
    const { dx, dz } = doorOffset(loc);

    if (loc.style === 'hotel') {
      buildHotel(scene, loc, dx, dz, obstacles);
    } else {
      const geo = new THREE.BoxGeometry(loc.width, loc.height, loc.depth);
      const mat = new THREE.MeshLambertMaterial({ color: loc.color });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(loc.x, loc.height / 2, loc.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      obstacles.push(mesh);

      // Flat roof trim
      const roofGeo = new THREE.BoxGeometry(loc.width + 0.4, 0.4, loc.depth + 0.4);
      const roofMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(loc.x, loc.height + 0.2, loc.z);
      scene.add(roof);
    }

    // Door marker on the building face
    const doorW = Math.min(2.4, loc.width * 0.4, loc.depth * 0.4);
    const doorH = 2.6;
    const doorGeo = new THREE.PlaneGeometry(doorW, doorH);
    const doorMat = new THREE.MeshLambertMaterial({ color: 0xffe066, side: THREE.DoubleSide });
    const door = new THREE.Mesh(doorGeo, doorMat);
    // position door flush on the correct face
    let doorX = loc.x;
    let doorZ = loc.z;
    if (dx !== 0) doorX = loc.x + dx * (loc.width / 2 + 0.05);
    if (dz !== 0) doorZ = loc.z + dz * (loc.depth / 2 + 0.05);
    door.position.set(doorX, doorH / 2, doorZ);
    door.rotation.y = dx !== 0 ? Math.PI / 2 : 0;
    scene.add(door);

    // Name sign above the door
    const sign = makeLabelSprite(loc.name);
    sign.position.set(doorX + dx * 0.3, loc.height + 1.4, doorZ + dz * 0.3);
    scene.add(sign);

    colliders.push({
      minX: loc.x - loc.width / 2, maxX: loc.x + loc.width / 2,
      minZ: loc.z - loc.depth / 2, maxZ: loc.z + loc.depth / 2,
    });

    // Entrance trigger point sits just outside the door, so the player must
    // stand on the doorstep (not inside the wall) to interact.
    const entranceStandoff = 2.5;
    entrances.push({
      id: loc.id,
      name: loc.name,
      url: loc.url,
      x: doorX + dx * entranceStandoff,
      z: doorZ + dz * entranceStandoff,
    });
  }

  // A few simple trees for greenery / entertainment park feel
  const treeSpots = [
    [-10, -10], [10, -10], [-10, 10], [10, 10],
    [-50, -50], [50, -50], [-50, 50], [50, 50],
    [-50, 0], [50, 0], [0, -50], [0, 50],
  ];
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
  const leavesMat = new THREE.MeshLambertMaterial({ color: 0x2f9e44 });
  for (const [x, z] of treeSpots) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 8), trunkMat);
    trunk.position.set(x, 1, z);
    scene.add(trunk);
    const leaves = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 8), leavesMat);
    leaves.position.set(x, 3.5, z);
    scene.add(leaves);
    obstacles.push(trunk, leaves);
    colliders.push({ minX: x - 0.4, maxX: x + 0.4, minZ: z - 0.4, maxZ: z + 0.4 });
  }

  // Lighting
  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x3a3a2a, 1.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(60, 90, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -80;
  sun.shadow.camera.right = 80;
  sun.shadow.camera.top = 80;
  sun.shadow.camera.bottom = -80;
  scene.add(sun);

  scene.background = new THREE.Color(0x8fd0ff);
  scene.fog = new THREE.Fog(0x8fd0ff, 60, 160);

  return { colliders, entrances, obstacles, bounds: CITY_HALF_SIZE - wallThickness };
}
