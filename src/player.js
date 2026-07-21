import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

const WALK_SPEED = 7;
const RUN_SPEED = 12;
const PLAYER_RADIUS = 0.4;
const EYE_HEIGHT = 1.7;

export class Player {
  constructor(camera, domElement, colliders, bounds) {
    this.camera = camera;
    this.controls = new PointerLockControls(camera, domElement);
    this.colliders = colliders;
    this.bounds = bounds;

    this.camera.position.set(0, EYE_HEIGHT, 20);

    this.move = { forward: false, back: false, left: false, right: false, run: false };
    this.velocity = new THREE.Vector3();

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    document.addEventListener('keydown', this._onKeyDown);
    document.addEventListener('keyup', this._onKeyUp);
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

  _resolveCollisions(pos) {
    // Clamp to city bounds
    pos.x = Math.max(-this.bounds + PLAYER_RADIUS, Math.min(this.bounds - PLAYER_RADIUS, pos.x));
    pos.z = Math.max(-this.bounds + PLAYER_RADIUS, Math.min(this.bounds - PLAYER_RADIUS, pos.z));

    // Push the player out of any overlapping building/obstacle box (circle vs AABB).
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

  update(delta) {
    if (!this.controls.isLocked) return;

    const speed = this.move.run ? RUN_SPEED : WALK_SPEED;
    const forwardInput = Number(this.move.forward) - Number(this.move.back);
    const rightInput = Number(this.move.right) - Number(this.move.left);

    this.velocity.set(0, 0, 0);
    if (forwardInput !== 0 || rightInput !== 0) {
      const dir = new THREE.Vector3(rightInput, 0, -forwardInput).normalize();
      this.velocity.x = dir.x * speed * delta;
      this.velocity.z = dir.z * speed * delta;
    }

    // Split large steps (slow frame, lag spike) into smaller sub-steps so no
    // single move can tunnel a collider thinner than the player's diameter.
    const stepDist = Math.hypot(this.velocity.x, this.velocity.z);
    const maxStep = PLAYER_RADIUS * 0.75;
    const subSteps = Math.max(1, Math.ceil(stepDist / maxStep));
    const stepX = this.velocity.x / subSteps;
    const stepZ = this.velocity.z / subSteps;

    for (let i = 0; i < subSteps; i++) {
      this.controls.moveRight(stepX);
      this.controls.moveForward(-stepZ);
      this.camera.position.y = EYE_HEIGHT;

      const resolved = this._resolveCollisions(this.camera.position.clone());
      this.camera.position.x = resolved.x;
      this.camera.position.z = resolved.z;
    }
  }

  get position() {
    return this.camera.position;
  }
}
