"""Brain Island on Streamlit.

The whole game lives in brain-island.html, plus the script files listed in
SCRIPTS. This app inlines them all into one page and shows it full-screen in an iframe. Progress is kept in the browser's localStorage,
per device, exactly like the offline file.
"""
from pathlib import Path

import streamlit as st

HERE = Path(__file__).parent
GAME = HERE / "brain-island.html"
# 3D pictures, the 3D library, and the Mystery Runner game
SCRIPTS = [HERE / n for n in ("brain-island-images.js", "brain-island-3d.js", "mystery-runner.js", "mystery-worlds.js", "mystery-missions.js")]

st.set_page_config(
    page_title="Brain Island – Learning Games for Kids",
    page_icon="🏝️",
    layout="wide",
    initial_sidebar_state="collapsed",
)


@st.cache_data(show_spinner=False)
def game_html(stamp: float) -> str:
    """The game with its script files inlined (the iframe can't load relative files)."""
    html = GAME.read_text(encoding="utf-8")
    for f in SCRIPTS:
        if f.exists():
            html = html.replace(f'<script src="{f.name}"></script>', "<script>" + f.read_text(encoding="utf-8") + "</script>", 1)
    return html


# Let the game fill the whole browser window: hide Streamlit's header, footer
# and padding, and stretch the game frame to the full viewport height.
st.markdown(
    """
    <style>
      header[data-testid="stHeader"], footer, #MainMenu,
      [data-testid="stToolbar"], [data-testid="stDecoration"], [data-testid="stStatusWidget"] {display: none !important;}
      html, body, [data-testid="stApp"], [data-testid="stAppViewContainer"] {overflow: hidden !important;}
      [data-testid="stMain"], [data-testid="stMainBlockContainer"], .block-container {padding: 0 !important; margin: 0 !important; max-width: 100% !important;}
      [data-testid="stVerticalBlock"] {gap: 0 !important;}
      [data-testid="stElementContainer"]:has(iframe), .element-container:has(iframe) {margin: 0 !important;}
      iframe {display: block; width: 100vw !important; height: 100vh !important; height: 100dvh !important; border: 0 !important;}
    </style>
    """,
    unsafe_allow_html=True,
)

html = game_html(sum(f.stat().st_mtime for f in [GAME, *SCRIPTS] if f.exists()))
if hasattr(st, "iframe"):  # Streamlit 1.5x+
    st.iframe(html, height=900, alt="Brain Island learning games")
else:  # older Streamlit
    import streamlit.components.v1 as components

    components.html(html, height=900, scrolling=False)
