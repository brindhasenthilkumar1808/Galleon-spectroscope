# Galleon Spectroscope

G1541 is a single-screen HTML5 Canvas physics puzzle set aboard a sunken galleon. No dependencies or build step are required.

## Run

Open `index.html` in a modern browser, or serve this folder locally:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Play

- Click the **SAIL** and **KEEL** switches to rotate their linked mirror panels by exactly 45 degrees.
- Click the moving cannon ballast to reverse its direction and change when it crosses the light path.
- Match the illuminated spectral bands to the absorption pattern on each elemental lock.
- Press **1** or **2** to start either room, **R** to restart, and **Enter** to advance the tutorial.
- Winning the tutorial offers a button to continue to the finale.

The finale's interlock releases only after both switches are on and both elemental patterns match. Keep an eye on the pressure timer and shifting ballast.

## Checks

Run the focused physics and puzzle tests with:

```powershell
node --test tests/game.test.js
```
