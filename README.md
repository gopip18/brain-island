# 🏝️ Brain Island

Learning games for children aged 7–8 (Class 1–2): 12 islands, each with the 🥇 Gold levels 11–20 (Balloon Shooter goes up to level 50, through four worlds with boss monsters). Examples: shooting the right letters, words and answers, adding and taking away within 20, rupee coins, tens and ones, telling the time, rhymes, opposites, 3D shapes, fractions, road-and-bridge mazes where you drag an animal to its treat, and 9-colour water sort.

The easier levels 1–10 are no longer playable, so every island starts at level 11. Their code is still in the file because some gold levels reuse it. To bring them back, set `FIRST = 0` in `brain-island.html`.

**Mystery Runner** is a 3D game: remember a magic picture, run around a misty world and its buildings to find the 5 lost things, pop the right balloons with a bubble blaster, solve a lights or scale puzzle, work out where the key is, and open the big door with a code you had to remember. Levels 11–20 are ready, each in its own world: Farm, Jungle, Desert, Flower Garden, Snowy Mountain, Mushroom Forest, Savanna, Bamboo Forest, Crystal Cave and Volcano. Levels 21–50 are not built yet.

Each finished level earns stars and a sticker. Finishing levels 11–20 of an island earns a Gold certificate. A grown-up can change settings in the Parent Corner: hold the 🔒 for 3 seconds.

## Play

- **Online:** open the Streamlit app link.
- **Offline:** open `brain-island.html` in any browser. Keep the three `.js` files in the same folder. Without `brain-island-images.js` the game shows emoji instead of 3D pictures; without the other two, Mystery Runner cannot be played.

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
| `mystery-runner.js` | The Mystery Runner game: level data, 3D world and puzzles |
| `brain-island-3d.js` | 3D library (Three.js, MIT licence; see `THIRD_PARTY_NOTICES.md`) |
| `streamlit_app.py` | Shows the game full-screen in Streamlit |
| `requirements.txt`, `.streamlit/config.toml` | Streamlit settings |
