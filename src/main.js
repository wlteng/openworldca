import * as THREE from 'three';
import './style.css';
import { buildWorld } from './world.js';
import { createCharacter } from './character.js';
import { Player } from './player.js';
import { Interaction } from './interaction.js';
import { UI } from './ui.js';

const app = document.querySelector('#app');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  500,
);

const { colliders, entrances, obstacles, bounds } = buildWorld(scene);
const characterRig = createCharacter();
scene.add(characterRig.group);

const player = new Player(camera, renderer.domElement, colliders, bounds, obstacles, characterRig);
scene.add(camera);

const uiRoot = document.createElement('div');
uiRoot.id = 'ui-root';
app.appendChild(uiRoot);
const ui = new UI(uiRoot, () => player.lock());
const interaction = new Interaction(entrances, ui);

player.onLock(() => ui.hideOverlay());
player.onUnlock(() => ui.showOverlay('Paused'));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  player.update(delta);
  interaction.update(player.position);
  renderer.render(scene, camera);
}

animate();
