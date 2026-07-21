export class UI {
  constructor(root, onPlayClick) {
    root.innerHTML = `
      <div id="crosshair"></div>
      <div id="prompt" class="hidden"></div>
      <div id="hint">WASD move · mouse look · Shift run · E enter</div>
      <div id="overlay">
        <div id="overlay-card">
          <h1>Open World City</h1>
          <p>Explore the city on foot. Walk up to a shop or attraction and press
             <strong>E</strong> to enter &mdash; it opens that place's page.</p>
          <ul>
            <li><strong>WASD</strong> / Arrow keys &mdash; move</li>
            <li><strong>Mouse</strong> &mdash; look around</li>
            <li><strong>Shift</strong> &mdash; run</li>
            <li><strong>E</strong> &mdash; enter building near you</li>
            <li><strong>Esc</strong> &mdash; release mouse / pause</li>
          </ul>
          <button id="play-btn">Click to Play</button>
        </div>
      </div>
    `;
    this.overlay = root.querySelector('#overlay');
    this.overlayCard = root.querySelector('#overlay-card');
    this.prompt = root.querySelector('#prompt');
    this.playBtn = root.querySelector('#play-btn');
    this.playBtn.addEventListener('click', onPlayClick);
  }

  showOverlay(message) {
    if (message) {
      this.overlayCard.querySelector('h1').textContent = message;
    }
    this.overlay.classList.remove('hidden');
  }

  hideOverlay() {
    this.overlay.classList.add('hidden');
  }

  setPrompt(text) {
    if (!text) {
      this.prompt.classList.add('hidden');
      return;
    }
    this.prompt.textContent = `Press E to enter ${text}`;
    this.prompt.classList.remove('hidden');
  }
}
