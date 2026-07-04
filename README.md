# Disha frontend

React (Vite) UI for the Disha placement-prep copilot. Four modes — Ask, Quiz me,
Mock interview, Code review — with the backend's telemetry rendered per message:
a latency bar segmented by agent, token counts, and USD cost, plus a running
session cost meter.

## Run (dev)

Backend must be up first (`make run` or `docker compose up` in the main repo,
listening on :8000). Then:

```bash
npm install
npm run dev        # http://localhost:5173 — proxies /ask and /health to :8000
```

## Production build served by FastAPI (single deployable)

```bash
npm run build      # outputs dist/
```

Copy `dist/` into the backend repo as `static/`, then add to `src/disha/api/app.py`:

```python
from fastapi.staticfiles import StaticFiles
app.mount("/", StaticFiles(directory="static", html=True), name="ui")
```

(Mount it AFTER the /ask, /health and /metrics routes are declared.)
Now the whole app — UI and API — ships as one container on :8000. No CORS
config needed in either mode: the dev server proxies, and production is
same-origin.

## Layout

```
index.html                  fonts + root
vite.config.js              dev proxy to :8000
src/App.jsx                 state, modes, API calls, session totals
src/components/Sidebar.jsx  brand, route legend, session cost meter, API status
src/components/Message.jsx  per-route rendering (qa / quiz / interview / review / blocked)
src/components/TraceBar.jsx the telemetry strip under every response
src/styles.css              design tokens + all styling (no framework)
```

Deliberately no UI framework, no state library, no CSS framework — two runtime
dependencies (react, react-dom). Easy to defend in an interview.
