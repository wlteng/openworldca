import { INTERACT_RADIUS } from './locations.js';

// Set to false to navigate the current tab instead of opening a new one.
const OPEN_IN_NEW_TAB = true;

export class Interaction {
  constructor(entrances, ui) {
    this.entrances = entrances;
    this.ui = ui;
    this.nearest = null;

    this._onKeyDown = this._onKeyDown.bind(this);
    document.addEventListener('keydown', this._onKeyDown);
  }

  _onKeyDown(e) {
    if (e.code !== 'KeyE' || !this.nearest) return;
    this.enter(this.nearest);
  }

  enter(entrance) {
    if (OPEN_IN_NEW_TAB) {
      window.open(entrance.url, '_blank', 'noopener');
    } else {
      window.location.href = entrance.url;
    }
  }

  update(playerPos) {
    let closest = null;
    let closestDist = Infinity;
    for (const ent of this.entrances) {
      const dx = playerPos.x - ent.x;
      const dz = playerPos.z - ent.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < INTERACT_RADIUS && dist < closestDist) {
        closest = ent;
        closestDist = dist;
      }
    }
    this.nearest = closest;
    this.ui.setPrompt(closest ? closest.name : null);
  }
}
