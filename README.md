# <p align="center">🪶 QuillNest</p>

<p align="center">
  <strong>The Ultimate Collaborative Anthology Platform</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/MERN-Stack-blue.svg" alt="MERN Stack">
  <img src="https://img.shields.io/badge/Real--time-Socket.io-orange.svg" alt="Socket.io">
  <img src="https://img.shields.io/badge/AI-Assisted-green.svg" alt="AI Assisted">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License MIT">
</p>

---

## 🌟 Overview

QuillNest is a sophisticated full-stack MERN application designed for authors, editors, and project managers to collaborate on book anthologies in real-time. It bridges the gap between creative writing and professional publishing by integrating AI assistance, automated document workflows, and high-fidelity PDF exporting.

---

## 🎨 Visual Showcase

### 🖥️ Modern Dashboard
> **Visual Description:** *A clean, minimalist dashboard featuring card-based project views. Each card displays real-time "Presence Indicators" (glowing green pips) showing which collaborators are currently active. A progress bar at the bottom of each card indicates the anthology's completion percentage.*

### ✍️ Writing Workspace
> **Visual Description:** *A distraction-free writing environment with a rich-text editor (TipTap). On the right, an **AI Sidebar** provides context-aware suggestions. In the margin, **Anchored Comments** appear as floating bubbles, color-coded by the editor who left them.*

### 💬 Discussion Room
> **Visual Description:** *A vibrant, Slack-like chat interface with **Live Typing Indicators**. Team members can discuss plot points and deadlines, with messages updating instantly across all clients.*

---

## ✨ Key Features

- **🌐 Real-Time Collaboration:** Powered by Socket.io for presence tracking and live updates.
- **🤖 AI-Powered Assistant:** Role-specific Groq AI help for authors (brainstorming) and editors (refining).
- **📄 Professional PDF Export:** Automatically generates complete anthologies with a Cover Page, Table of Contents, and Colophon.
- **🕒 Deadline Management:** Automated cron-based notifications at 48h, 24h, and 1h before deadlines.
- **📂 Version Control:** Smart snapshots that save your progress every time you change more than 5% of the content.
- **📊 Word Count Analytics:** Live tracking that estimates page counts based on professional publishing standards.

---

## 🛠️ Tech Stack

| Frontend | Backend | DevOps & Services |
| :--- | :--- | :--- |
| **React** (Vite) | **Node.js** | **MongoDB** (Atlas) |
| **Zustand** (State) | **Express** | **Puppeteer** (PDF Gen) |
| **Socket.io-client** | **Socket.io** | **Groq Cloud** (AI) |
| **Tailwind CSS** | **Mongoose** | **Nodemailer** (Email) |

---

## 🚀 Getting Started

### 📋 Prerequisites
- **Node.js** (v18+)
- **MongoDB** (Local or Atlas)
- **Groq API Key** (Get it [here](https://console.groq.com))
- **Gmail App Password** (For notifications)

### 🔧 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Jeeva-AJ/QuillNest.git
   cd QuillNest
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` folder:
   ```env
   MONGO_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   GROQ_API_KEY=your_groq_key
   CLIENT_URL=http://localhost:5173
   PORT=5000
   ```

3. **Frontend Setup:**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Launch:**
   Open [http://localhost:5173](http://localhost:5173) to see QuillNest in action!

---

## 👥 Meet the Roles

- **👑 Admin:** The architect. Creates projects, invites the team, and pushes the final "Publish" button.
- **✍️ Author:** The creator. Drafts chapters and iterates based on feedback.
- **🧐 Editor:** The polisher. Reviews work, leaves anchored comments, and approves final versions.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">Made with ❤️ for the Writing Community</p>
