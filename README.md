# RankRush

RankRush is a real-time quiz assessment platform designed for student testing and administrator management, featuring a clean, responsive layout built with Poppins typography and a flat wine-maroon color scheme.

---

## Core Features

### For Students
* Browse and launch active quizzes from a clean dashboard grid.
* Take quizzes against a live countdown timer with smooth multi-choice radio options.
* View instant result grades (color-coded by score percentage) and attempt statistics.
* Compare scores on a real-time global leaderboard.

### For Admins
* Permissions scoped strictly to managing only self-created quizzes, submissions, and student attempt logs.
* Custom wizard flow to save quiz metadata and choose manual or JSON bulk uploader methods.
* Drag-and-drop JSON bulk question imports matching standard validation constraints.

---

## Tech Stack
* Frontend: React, React Router DOM, Custom Vanilla CSS, Context API
* Backend: Node.js, Express, MongoDB, Mongoose, JWT auth middleware

---

## Quick Start

### 1. Database & Configurations
Create a `.env` file inside the `backend` folder:
```env
PORT=8000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

### 2. Run Backend Server
```bash
cd backend
npm install
npm run dev
```

### 3. Run Frontend Server
```bash
cd frontend
npm install
npm start
```

Open `http://localhost:3000` in the browser to run the app.
