# 🏝️ Brain Island

Learning games for children aged 7–8 (Class 1–2): 12 islands, each with the 🥇 Gold levels 11–20 (Balloon Shooter and Mystery Runner go up to level 50). Examples: shooting the right letters, words and answers, adding and taking away within 20, rupee coins, tens and ones, telling the time, rhymes, opposites, 3D shapes, fractions, road-and-bridge mazes where you drag an animal to its treat, and 9-colour water sort.

The easier levels 1–10 are no longer playable, so every island starts at level 11. Their code is still in the file because some gold levels reuse it. To bring them back, set `FIRST = 0` in `brain-island.html`.

**Mystery Runner** is a 3D game. Every level is its own misty mystery world with 5 things to find, a memory task, a balloon shooting task, and a key for the big door.

- **Levels 11–20, Wild Lands:** remember a magic picture, find the lost things, solve a puzzle and open the door with a code.
- **Levels 21–30 Busy Town, 31–40 Story Land, 41–50 Space and Beyond:** four missions take turns, so two levels in a row never have the same story. Levels 30, 40 and 50 join two missions.
  - 🏃 **Chase and collect:** run after a cheeky animal or robot, jump over logs and puddles, and remember the order in which things fell.
  - 🐾 **Animal rescue:** find 5 lost babies and lead each one to the right home.
  - 🕵️ **Detective:** use clues to rule out suspects and find out who borrowed the key.
  - 🚪 **Escape rooms:** open five locked doors with levers, boxes, patterns, colour mixing and secret codes.

Each finished level earns stars and a sticker. Finishing levels 11–20 of an island earns a Gold certificate, and so does each later group of ten. A grown-up can change settings in the Parent Corner: hold the 🔒 for 3 seconds.

## Play

- **Online:** open the Streamlit app link.
- **Offline:** open `brain-island.html` in any browser. Keep the five `.js` files in the same folder. Without `brain-island-images.js` the game shows emoji instead of 3D pictures; without the others, Mystery Runner cannot be played.

Progress is saved in the browser on each device. Stars from one device or browser don't carry over to another. To open every level at once, turn on **Unlock all levels** in the Parent Corner.

## Run the Streamlit app locally

```
pip install -r requirements.txt
streamlit run streamlit_app.py
```

## Deploy on Streamlit Community Cloud

1. Go to share.streamlit.io and choose **Create app**, then **Deploy a public app from GitHub**.
2. Pick this repository, branch `main`, and main file `streamlit_app.py`.
3. Click **Deploy**.

To share a version without Streamlit's own menu, add `?embed=true` to the app link.

## Files

| File | What it is |
|---|---|
| `brain-island.html` | The whole game (works offline) |
| `brain-island-images.js` | 3D pictures (Microsoft Fluent Emoji, MIT licence; see `THIRD_PARTY_NOTICES.md`) |
| `mystery-runner.js` | The Mystery Runner game: 3D engine and levels 11–20 |
| `mystery-worlds.js` | Mystery Runner: the 30 worlds of levels 21–50 |
| `mystery-missions.js` | Mystery Runner: the four missions of levels 21–50 |
| `brain-island-3d.js` | 3D library (Three.js, MIT licence; see `THIRD_PARTY_NOTICES.md`) |
| `streamlit_app.py` | Shows the game full-screen in Streamlit |
| `requirements.txt`, `.streamlit/config.toml` | Streamlit settings |
