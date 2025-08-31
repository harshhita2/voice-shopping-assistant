# Voice Command Shopping Assistant

## Live Demo (fill after deploy)
- Frontend: (your Netlify/Vercel URL)
- Backend API: (your Render/Fly URL)


### Backend
```bash
cd backend
cp .env.example .env
npm i
npm run dev   
```

### Frontend
```bash
cd frontend
cp .env.example .env  
npm i
npm run dev            
```

## 200‑word Approach
I built a voice‑first shopping assistant optimized for clarity, speed. The frontend uses React (Vite) with the Web Speech API for on‑device speech recognition and spoken confirmations. Voice commands are parsed with a lightweight, deterministic intent/slot extractor (regex + small dictionaries for actions, units, brands, quantities), with a server parser fallback for consistency. Lists, history, and a small seed catalog power “Smart Suggestions”: items surface by recency/frequency with a seasonal boost, and substitutes are suggested from catalog mappings.

The UI is minimal and mobile‑first: a large mic button, a live transcript chip, a categorized list with quantity steppers, and a horizontal suggestions rail. The backend exposes REST endpoints (/list, /suggest, /search, /parse). It persists to a local JSON file by default; Firestore can be enabled via env vars. Offline/local fallback uses localStorage if the API is unreachable.

I deployed the frontend on Netlify/Vercel and the backend on Render/Fly to stay on a $0 demo tier. Known limits: browser speech accuracy varies (best on Chrome), the seed catalog is small, and JSON persistence on free hosts is ephemeral—use Firestore for durability.

