# Interactive 3D Model Viewer (Option A)

**Full Name:** Abdul Rafay  
**Applied Track / Domain:** Web / Mobile Development  
**Task Title:** Interactive 3D Model Viewer

---

## 📌 Description of Approach

This project is a web application built using **React Three Fiber** (a React renderer for Three.js) to display a single interactive 3D fish model.

The viewer supports:
- Mouse / touch **rotation** via drag
- **Zoom** via scroll / pinch
- Smooth orbit-style interaction using Three.js `OrbitControls`

The scene includes basic **ambient and directional lighting** to clearly highlight the model’s surface details and textures. A clean, minimal overlay UI displays the model’s name and a short description.

---

## 🛠️ Tools & Libraries Used

- **React + Vite** — project scaffolding and build tooling  
- **Three.js** — core 3D rendering engine  
- **@react-three/fiber** — React bindings for Three.js  
- **@react-three/drei** — helpers (OrbitControls)  
- **OBJLoader / MTLLoader** — loading the `.obj` / `.mtl` fish model  
- **3D Model Source:**  
  - *(Specify the source here, e.g. Sketchfab / TurboSquid / CGTrader)*  
  - *(Confirm that the model is freely licensed for use)*  

---

## ⚙️ Environment Setup (Important)

This submission includes **only the `src/` directory**.  
Please follow the steps below to set up the environment correctly.

### 1️⃣ Create a new Vite + React project

Make sure **Node.js (v18 or newer)** is installed.

```bash
npm create vite@latest fish-viewer