# AI Architecture Lab

An interactive, educational blog platform designed to teach complex AI architectures. Features dynamic matrix block-building visualizations, real-time hyperparameter sliding controls, mathematical calculations (via LaTeX & KaTeX), and operation complexity analysis (FLOPs).

Built with a **decoupled architecture**:
- **`/frontend`**: Static web interface ready for immediate deployment to **Netlify**.
- **`/backend`**: Lightweight **FastAPI** service serving parsed lessons from markdown documents.

---

## Directory Structure

```
AI_Page/
├── README.md                 <-- This setup guide
├── frontend/
│   ├── index.html            <-- Main layout, views & CDN loaders
│   ├── styles.css            <-- HSL dark theme & glassmorphic layout
│   ├── app.js                <-- Controller, API calls & formulas calculations
│   ├── animations.js         <-- Canvas-based 3D neural grid visualizer
│   └── netlify.toml          <-- Netlify deploy rules & redirects
└── backend/
    ├── requirements.txt      <-- Python packages
    ├── Procfile              <-- Deployment start instructions
    ├── main.py               <-- FastAPI REST server
    ├── .venv/                <-- Python virtual environment (local only)
    └── lessons/              <-- Markdown content directory
        ├── transformer_attention.md
        └── resnet_block.md
```

---

## Local Setup & Development

### 1. Launch the Backend Server

First, ensure you have Python 3 installed. Navigate to the backend directory and set up the virtual environment:

```bash
# Move to the backend folder
cd backend

# Create virtual environment (if not already created)
python -m venv .venv

# Activate the environment
# On Windows (cmd/PowerShell):
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
python main.py
```

The API will now be running locally at `http://localhost:8000`. You can inspect the interactive docs at `http://localhost:8000/docs`.

### 2. Launch the Frontend

Since the frontend is static HTML, CSS, and JS, you can run it using any simple local server. Ensure the backend server is running so the frontend can retrieve lesson content.

Inside the `/frontend` directory:

* **Option A: Python server**
  ```bash
  cd frontend
  python -m http.server 5500
  ```
  Open `http://localhost:5500` in your web browser.

* **Option B: Node/Npx serve**
  ```bash
  cd frontend
  npx serve -l 5500
  ```

* **Option C: VS Code Live Server**
  Right-click `index.html` and click **Open with Live Server** (usually runs on port 5500).

* **Note:** The frontend automatically checks for the backend at `http://localhost:8000`. If it's offline, the page will alert you in the sidebar and enable a **Mock Data Mode** fallback so you can still experience the visualizations and interactive sliders.

---

## Deployment Instructions

### Backend (Render / Railway / Heroku)

1. Push the contents of the `/backend` folder to a GitHub repository (or deploy a monorepo by specifying the root folder as `backend`).
2. Set the build command to `pip install -r requirements.txt`.
3. Set the start command to `uvicorn main:app --host 0.0.0.0 --port $PORT` (this is automatically configured in the `Procfile`).
4. Copy the public URL provided by your backend host (e.g., `https://ai-lab-api.onrender.com`).

### Frontend (Netlify)

1. Connect your repository to Netlify and select the `/frontend` directory as the base directory (or publish directory `.`).
2. Netlify will read the `netlify.toml` file automatically for routing and redirect behaviors.
3. Once deployed, open `frontend/app.js` and update `this.apiBaseUrl` to match your deployed backend URL. Push the change, and Netlify will redeploy instantly.
