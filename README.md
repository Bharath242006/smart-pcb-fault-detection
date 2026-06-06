# Smart PCB Fault Detection System

**Intelligent Multi-Agent PCB Fault Detection and Analysis Platform**

A production-ready, industry-grade web platform for detecting and analyzing Printed Circuit Board (PCB) defects using Computer Vision, Deep Learning (YOLOv8), and a coordinated **LangGraph** multi-agent AI workflow.

![Stack](https://img.shields.io/badge/React-Vite-61DAFB)
![Stack](https://img.shields.io/badge/FastAPI-Python-009688)
![Stack](https://img.shields.io/badge/DB-PostgreSQL%2FSQLite-336791)

---

## Features

| Module | Capabilities |
|--------|-------------|
| **Landing Page** | Hero, animated stats, feature showcase, mobile responsive |
| **Authentication** | Register, Login, Logout, Forgot Password, JWT, Admin/Inspector roles |
| **Dashboard** | Summary cards, recent inspections table |
| **PCB Inspection** | Drag-drop upload, camera capture, YOLOv8 detection, bounding boxes |
| **Multi-Agent AI** | 6 LangGraph agents: Vision → Detection → Classification → Root Cause → Repair → Report |
| **Analytics** | Daily/weekly/monthly trends, defect & severity charts (Recharts) |
| **History** | Search, filter, pagination, view/delete, PDF download |
| **Reports** | Professional PDF with defects, severity, root cause, repair steps |

### Detected Defect Types (10)
Broken Track · Missing Component · Short Circuit · Open Circuit · Solder Bridge · Excess Solder · Missing Pad · Damaged Trace · Burnt Area · Component Misalignment

---

## Project Structure

```
PCB FAULT DETECTION/
├── frontend/                 # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── layouts/
│   └── vercel.json
├── backend/                  # FastAPI + LangGraph + YOLOv8
│   └── app/
│       ├── api/
│       ├── models/
│       ├── schemas/
│       ├── services/
│       ├── agents/
│       ├── ai/
│       └── database/
├── database/
│   └── schema.sql            # Supabase PostgreSQL schema
└── dataset/samples/          # Sample PCB images
```

---

## Quick Start (Runs Immediately)

### Prerequisites
- **Node.js** 18+
- **Python** 3.11+

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements-dev.txt
copy .env.example .env   # or use included .env
python run.py
```

API: **http://localhost:8000** · Docs: **http://localhost:8000/docs**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: **http://localhost:5173**

### 3. Demo Login

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@pcbsentinel.ai` | `admin123` |
| Inspector | `inspector@pcbsentinel.ai` | `inspector123` |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | JWT signing secret |
| `DATABASE_URL` | Supabase PostgreSQL URL (empty = SQLite) |
| `USE_MOCK_DETECTION` | `true` = demo without YOLO weights |
| `YOLO_MODEL_PATH` | Path to custom `.pt` weights |
| `ALLOWED_ORIGINS` | CORS origins (comma-separated) |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend URL (e.g. `https://your-api.onrender.com`) |

---

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login, returns JWT |
| POST | `/auth/forgot-password` | Password reset (demo) |
| GET | `/auth/me` | Current user |
| POST | `/upload` | Upload PCB image |
| POST | `/detect` | Run multi-agent detection |
| GET | `/inspections` | Dashboard data |
| GET | `/inspection/{id}` | Inspection detail |
| GET | `/analytics` | Analytics charts data |
| POST | `/generate-report` | Generate PDF report |
| GET | `/history` | Paginated history |
| DELETE | `/history/{id}` | Delete inspection |

---

## Multi-Agent Workflow (LangGraph)

```
Vision Agent → Detection Agent → Classification Agent
      → Root Cause Agent → Repair Agent → Report Agent
```

1. **Vision Agent** — Image validation, denoising, CLAHE enhancement  
2. **Detection Agent** — YOLOv8 inference (or mock)  
3. **Classification Agent** — Severity & confidence scoring  
4. **Root Cause Agent** — Manufacturing insights  
5. **Repair Agent** — Rework instructions  
6. **Report Agent** — Final narrative + PDF trigger  

---

## Database

### SQLite (default)
Runs automatically with zero configuration for local development.

### Supabase PostgreSQL (production)
1. Create a Supabase project  
2. Run `database/schema.sql` in the SQL Editor  
3. Set `DATABASE_URL` in backend environment  

---

## Full AI Stack Install (YOLOv8 + PyTorch)

```bash
pip install -r requirements.txt
```

Place trained weights at `backend/models/pcb_yolov8.pt` and set:

```
USE_MOCK_DETECTION=false
```

---

## Deployment

### Frontend → Vercel
1. Import `frontend/` repository  
2. Set `VITE_API_URL` to your Render backend URL  
3. Deploy  

### Backend → Render
1. Connect `backend/` repository  
2. Use `render.yaml` or manual setup:
   - Build: `pip install -r requirements-dev.txt`
   - Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Set env vars: `SECRET_KEY`, `DATABASE_URL`, `ALLOWED_ORIGINS`, `USE_MOCK_DETECTION`  

### Database → Supabase
Apply `database/schema.sql` and configure `DATABASE_URL`.

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, Vite, Tailwind CSS, Framer Motion, Recharts, Axios |
| Backend | FastAPI, Python 3.11, SQLAlchemy |
| AI | YOLOv8, OpenCV, PyTorch, LangGraph |
| Auth | JWT, bcrypt |
| Reports | ReportLab PDF |
| Deploy | Vercel, Render, Supabase |

---

## License

Academic / Final Year Engineering Project — Smart PCB Fault Detection System © 2026
