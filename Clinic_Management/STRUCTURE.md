# AI Clinic – Folder structure

Everything lives inside **Clinic_Management**. There are no `backend` or `client` folders at the project root.

```
Clinic_Management/
├── README.md
├── STRUCTURE.md
│
├── backend/                    ← Node + Express API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── index.js
│   ├── package.json            ← only backend deps
│   └── package-lock.json
│
└── client/                     ← React frontend (the only place for frontend)
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html               ← single index.html (only here)
    ├── package.json             ← only frontend deps
    ├── package-lock.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

No `package.json`, `index.html`, or `package-lock.json` at Clinic_Management root—only inside `backend/` and `client/`.

## How to run

**Backend (terminal 1):**
```bash
cd Clinic_Management/backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
→ API at http://localhost:5000

**Frontend (terminal 2):**
```bash
cd Clinic_Management/client
npm install
npm run dev
```
→ App at http://localhost:3000

The frontend is **only** in `Clinic_Management/client`. Do not run `npm run dev` from `Clinic_Management` root; run it from `Clinic_Management/client`.
