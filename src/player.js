import * as THREE from 'three';

const WALK_SPEED = 5.5;
const RUN_SPEED = 9.5;
const PLAYER_RADIUS = 0.35;
const CHAR_EYE_HEIGHT = 1.5;

const MOUSE_SENSITIVITY = 0.0022;
const MIN_PHI = 0.5; // radians from straight-up; smaller = more overhead
const MAX_PHI = 1.45;
const MIN_RADIUS = 2.5;
const MAX_RADIUS = 11;
const DEFAULT_RADIUS = 6.5;
const CAMERA_MIN_CLAMP = 1.2;
const CAMERA_COLLISION_BUFFER = 0.4;
const TURN_RATE = 12; // higher = character snaps to facing direction faster
const ANIM_SPEED = 1.8;
const ANIM_EASE = 8;
const MAX_LEG_SWING = 0.6;
const MAX_RUN_SWING = 0.9;

export class Player {
  constructor(camera, domElement, colliders, bounds, obstacles, characterRig) {
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;
    this.bounds = bounds;
    this.obstacles = obstacles;
    this.rig = characterRig;
    this.root = characterRig.group;
    this.root.position.set(0, 0, 20);

    this.theta = 0; // camera/character facing angle around Y
    this.phi = 1.0; // camera pitch (polar angle from +Y)
    this.radius = DEFAULT_RADIUS;

    this.isLocked = false;
    this.move = { forward: false, back: false, left: false, right: false, run: false };
    this.walkPhase = 0;
    this.animAmp = 0;

    this._raycaster = new THREE.Raycaster();
    this._lockListeners = [];
    this._unlockListeners = [];

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onPointerLockChange = this._onPointerLockChange.bind(this);

    document.addEventListener('keydown', this._onKeyDown);
    document.addEventListener('keyup', this._onKeyUp);
    document.addEventListener('mousemove', this._onMouseMove);
    domElement.addEventListener('wheel', this._onWheel, { passive: true });
    document.addEventListener('pointerlockchange', this._onPointerLockChange);

    this._updateCamera();
  }

  onLock(fn) { this._lockListeners.push(fn); }
  onUnlock(fn) { this._unlockListeners.push(fn); }

  lock() {
    this.domElement.requestPointerLock();
  }

  _onPointerLockChange() {
    this.isLocked = document.pointerLockElement === this.domElement;
    for (const fn of this.isLocked ? this._lockListeners : this._unlockListeners) fn();
  }

  _onKeyDown(e) {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp': this.move.forward = true; break;
      case 'KeyS': case 'ArrowDown': this.move.back = true; break;
      case 'KeyA': case 'ArrowLeft': this.move.left = true; break;
      case 'KeyD': case 'ArrowRight': this.move.right = true; break;
      case 'ShiftLeft': case 'ShiftRight': this.move.run = true; break;
    }
  }

  _onKeyUp(e) {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp': this.move.forward = false; break;
      case 'KeyS': case 'ArrowDown': this.move.back = false; break;
      case 'KeyA': case 'ArrowLeft': this.move.left = false; break;
      case 'KeyD': case 'ArrowRight': this.move.right = false; break;
      case 'ShiftLeft': case 'ShiftRight': this.move.run = false; break;
    }
  }

  _onMouseMove(e) {
    if (!this.isLocked) return;
    this.theta -= e.movementX * MOUSE_SENSITIVITY;
    this.phi -= e.movementY * MOUSE_SENSITIVITY;
    this.phi = Math.max(MIN_PHI, Math.min(MAX_PHI, this.phi));
  }

  _onWheel(e) {
    this.radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, this.radius + e.deltaY * 0.01));
  }

  _resolveCollisions(pos) {
    pos.x = Math.max(-this.bounds + PLAYER_RADIUS, Math.min(this.bounds - PLAYER_RADIUS, pos.x));
    pos.z = Math.max(-this.bounds + PLAYER_RADIUS, Math.min(this.bounds - PLAYER_RADIUS, pos.z));

    for (const box of this.colliders) {
      const insideX = pos.x > box.minX && pos.x < box.maxX;
      const insideZ = pos.z > box.minZ && pos.z < box.maxZ;

      if (insideX && insideZ) {
        // Center is fully inside the box (can happen after a large step on a
        // slow frame): push out through the nearest face instead of relying
        // on a direction vector, which would be degenerate here.
        const pushWest = pos.x - box.minX;
        const pushEast = box.maxX - pos.x;
        const pushNorth = pos.z - box.minZ;
        const pushSouth = box.maxZ - pos.z;
        const min = Math.min(pushWest, pushEast, pushNorth, pushSouth);
        if (min === pushWest) pos.x = box.minX - PLAYER_RADIUS;
        else if (min === pushEast) pos.x = box.maxX + PLAYER_RADIUS;
        else if (min === pushNorth) pos.z = box.minZ - PLAYER_RADIUS;
        else pos.z = box.maxZ + PLAYER_RADIUS;
        continue;
      }

      const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
        const dist = Math.sqrt(distSq);
        const overlap = PLAYER_RADIUS - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      }
    }
    return pos;
  }

  _rotateCharacterTowards(targetAngle, delta) {
    const current = this.root.rotation.y;
    let diff = targetAngle - current;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const t = Math.min(1, TURN_RATE * delta);
    this.root.rotation.y = current + diff * t;
  }

  _applyWalkAnim(delta, moving, running) {
    const targetAmp = moving ? 1 : 0;
    this.animAmp += (targetAmp - this.animAmp) * Math.min(1, ANIM_EASE * delta);
    if (moving) {
      const speed = running ? RUN_SPEED : WALK_SPEED;
      this.walkPhase += delta * speed * ANIM_SPEED;
    }
    const maxSwing = running ? MAX_RUN_SWING : MAX_LEG_SWING;
    const angle = Math.sin(this.walkPhase) * maxSwing * this.animAmp;
    this.rig.legL.rotation.x = angle;
    this.rig.legR.rotation.x = -angle;
    this.rig.armL.rotation.x = -angle;
    this.rig.armR.rotation.x = angle;
  }

  update(delta) {
    let moving = false;
    if (this.isLocked) {
      const running = this.move.run;
      const speed = running ? RUN_SPEED : WALK_SPEED;
      const forwardInput = Number(this.move.forward) - Number(this.move.back);
      const rightInput = Number(this.move.right) - Number(this.move.left);

      if (forwardInput !== 0 || rightInput !== 0) {
        const sinT = Math.sin(this.theta);
        const cosT = Math.cos(this.theta);
        const forward = new THREE.Vector3(-sinT, 0, -cosT);
        const right = new THREE.Vector3(cosT, 0, -sinT);

        const moveDir = new THREE.Vector3()
          .addScaledVector(forward, forwardInput)
          .addScaledVector(right, rightInput);

        if (moveDir.lengthSq() > 0.0001) {
          moving = true;
          moveDir.normalize();
          this._rotateCharacterTowards(Math.atan2(moveDir.x, moveDir.z), delta);

          const stepDist = speed * delta;
          const maxStep = PLAYER_RADIUS * 0.75;
          const subSteps = Math.max(1, Math.ceil(stepDist / maxStep));
          const stepX = (moveDir.x * stepDist) / subSteps;
          const stepZ = (moveDir.z * stepDist) / subSteps;

          for (let i = 0; i < subSteps; i++) {
            const resolved = this._resolveCollisions({
              x: this.root.position.x + stepX,
              z: this.root.position.z + stepZ,
            });
            this.root.position.x = resolved.x;
            this.root.position.z = resolved.z;
          }
        }
      }

      this._applyWalkAnim(delta, moving, this.move.run);
    }

    this._updateCamera();
  }

  _updateCamera() {
    const focus = this.root.position.clone();
    focus.y += CHAR_EYE_HEIGHT;

    const sinPhi = Math.sin(this.phi);
    const cosPhi = Math.cos(this.phi);
    const sinT = Math.sin(this.theta);
    const cosT = Math.cos(this.theta);
    const dir = new THREE.Vector3(sinPhi * sinT, cosPhi, sinPhi * cosT);

    let radius = this.radius;
    this._raycaster.set(focus, dir);
    this._raycaster.far = radius;
    this._raycaster.near = 0.05;
    const hits = this._raycaster.intersectObjects(this.obstacles, false);
    if (hits.length > 0) {
      radius = Math.max(CAMERA_MIN_CLAMP, hits[0].distance - CAMERA_COLLISION_BUFFER);
    }

    const camPos = focus.clone().addScaledVector(dir, radius);
    camPos.y = Math.max(camPos.y, 0.6);
    this.camera.position.copy(camPos);
    this.camera.lookAt(focus);
  }

  get position() {
    return this.root.position;
  }
}
