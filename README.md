# 🏝️ Brain Island

Learning games for children aged 7–8 (Class 1–2): 12 islands, each with the 🥇 Gold levels 11–20 (Balloon Shooter goes up to level 50, through four worlds with boss monsters). Examples: shooting the right letters, words and answers, adding and taking away within 20, rupee coins, tens and ones, telling the time, rhymes, opposites, 3D shapes, fractions, road-and-bridge mazes where you drag an animal to its treat, and 9-colour water sort.

The easier levels 1–10 are no longer playable, so every island starts at level 11. Their code is still in the file because some gold levels reuse it. To bring them back, set `FIRST = 0` in `brain-island.html`.

Each finished level earns stars and a sticker. Finishing levels 11–20 of an island earns a Gold certificate. A grown-up can change settings in the Parent Corner: hold the 🔒 for 3 seconds.

## Play

- **Online:** open the Streamlit app link.
- **Offline:** open `brain-island.html` in any browser. Keep `brain-island-images.js` in the same folder for the 3D pictures; without it the game shows emoji instead.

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
| `streamlit_app.py` | Shows the game full-screen in Streamlit |
| `requirements.txt`, `.streamlit/config.toml` | Streamlit settings |
