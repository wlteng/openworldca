# Open World City

A browser-based, low-poly "Minecraft-style" open-world city built with Three.js.
Walk the streets in first person, and press **E** near any shop or attraction to
open that place's page.

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL, click "Click to Play" to lock the mouse, then:

- **WASD** / arrow keys — move
- **Mouse** — look around
- **Shift** — run
- **E** — enter the building you're standing near (opens its URL in a new tab)
- **Esc** — release the mouse / pause

## Adding or editing shops

Everything about the city's buildings lives in `src/locations.js`: position,
footprint size, height, color, which side the door is on, and the `url` to
open when a player presses E there. Add a new entry to the `LOCATIONS` array
to add a new shop or attraction — no other code needs to change.

Buildings are solid: the player collides with their footprint and can't walk
through walls, only enter via the marked door/URL interaction.
