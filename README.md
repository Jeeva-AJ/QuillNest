# QuillNest 📖 — Collaborative Anthology Platform

A full-stack MERN application for collaborative anthology management with real-time features, AI assistance, and automated publishing.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Gmail account (for email notifications)
- Groq Cloud API key (free at https://console.groq.com)

### Backend Setup

```bash
cd backend
npm install
```

Edit `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/quillnest
JWT_SECRET=your_secret_key_here
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
GROQ_API_KEY=your_groq_api_key
CLIENT_URL=http://localhost:5173
PORT=5000
```

Start backend:
```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Visit: **http://localhost:5173**

---

## 🎭 User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Create anthologies, invite members, set deadlines, export PDF |
| **Author** | Accept invitations, write chapters, submit for review |
| **Editor** | Review manuscripts, comment, approve/request changes |

## 📋 Document Workflow

```
Draft → Pending Review → [Changes Requested ↺] → Approved
                      → Editor Revision (collaborative edit)
```

## ✨ Features

- **Real-Time Presence** — See who's online on project cards
- **Live Typing Indicators** — In the discussion room and workspace  
- **Version Control** — Automatic snapshots on ≥5% content change, with restore
- **Anchored Comments** — Color-coded editor feedback tied to text excerpts
- **Word Count Analytics** — 300 words = 1 page estimation
- **PDF Export** — Professional anthology PDF with cover, TOC, chapters, colophon
- **Deadline Cron** — Automated 48h/24h/1h pressure notifications
- **AI Sidebars** — Role-specific Groq AI assistant
- **Group Chat** — Socket.io powered discussion room

## 🏗 Architecture

```
backend/
├── models/          # Mongoose schemas
├── routes/          # Express API routes
├── services/        # PDF, Email, Cron, Notifications
├── middleware/       # JWT auth + RBAC
└── server.js        # Express + Socket.io server

frontend/src/
├── pages/           # Role-specific pages
├── components/      # Shared UI components
├── store/           # Zustand state management
├── lib/             # Axios + Socket.io clients
└── hooks/           # usePresence hook
```
