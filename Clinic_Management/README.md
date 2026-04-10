# AI Clinic Management + Smart Diagnosis SaaS

MERN stack clinic management with JWT auth, role-based access (Admin, Doctor, Receptionist, Patient), Recharts analytics, and OpenAI-assisted diagnosis.

## Tech stack

- **Backend:** Node.js, Express, MongoDB, JWT, RBAC
- **Frontend:** React, Tailwind CSS, Recharts, jsPDF (prescription PDF)
- **AI:** OpenAI API for diagnosis suggestions and prescription explanations (optional)

## Folder structure

All project code is inside **Clinic_Management** (see [STRUCTURE.md](STRUCTURE.md)):

- **Clinic_Management/backend** – API (Node, Express, MongoDB)
- **Clinic_Management/client** – React frontend (Tailwind, Vite)

There are no separate `backend` or `client` folders at the project root.

## Setup

### Backend

```bash
cd Clinic_Management/backend
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET. Optional: OPENAI_API_KEY for AI features.
npm install
npm run seed    # Creates admin@clinic.com / Admin@123 and sample subscription plans
npm run dev     # Runs on http://localhost:5000
```

### Frontend

```bash
cd Clinic_Management/client
npm install
npm run dev     # Runs on http://localhost:3000, proxies /api to backend
```

**Important:** Run the frontend from **Clinic_Management/client**, not from Clinic_Management root.

### Demo logins (after seed)

- **Admin:** admin@clinic.com / Admin@123  
- Create Doctor/Receptionist from Admin panel, or register at /register  
- Patient: register at /register with role Patient  

## User roles

| Role          | Features |
|---------------|----------|
| **Admin**     | Manage doctors, receptionists; view analytics; subscription plans; system usage |
| **Doctor**    | Appointments, patient history, diagnosis, prescriptions, AI assistance, personal stats |
| **Receptionist** | Register patients, book appointments, update patient info, daily schedule |
| **Patient**   | Profile, appointment history, prescriptions, download PDF, AI explanation (if set) |

## AI integration

Set `OPENAI_API_KEY` in backend `.env` to enable:

- **Doctor:** “Get AI diagnosis suggestion” on new prescription (symptoms → differential + suggestions).
- **Doctor:** “Generate AI explanation” for the prescription (plain-language text for the patient).
- **Patient:** View “AI-generated explanation” on each prescription when the doctor added it.

## Project structure

```
Clinic_Management/
  backend/       config, models, middleware, controllers, routes, scripts/seed.js
  client/       src/ (context, utils, components, pages), index.html, vite.config.js, tailwind
```

All frontend is JavaScript (no TypeScript). Styling is Tailwind CSS.
