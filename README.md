# CirraLCA — Life Cycle Assessment Prediction System

CirraLCA is a full-stack web application that predicts environmental impact (CO₂ emissions, energy usage, and environmental impact score) using a Machine Learning model.

The system uses React (Frontend), Node.js (Backend), Flask (ML API), and MongoDB (Database).

---

# Project Structure

lca_webapp
│
├── client      → React Frontend
├── server      → Node.js Backend
├── ml          → Machine Learning Model (Flask API)
├── README.md
└── .gitignore

---

# Ports Used

| Service | Port  |
| ------- | ----- |
| React   | 3000  |
| Node    | 5000  |
| Flask   | 5001  |
| MongoDB | 27017 |

---

# First Time Setup (After Cloning Project)

Open terminal in project folder and run:

## Install Frontend Dependencies

```
cd client
npm install
cd ..
```

## Install Backend Dependencies

```
cd server
npm install
cd ..
```

## Install ML Dependencies

```
cd ml
pip install -r requirements.txt
python train_model.py
cd ..
```

---

# Run The Project

Open **4 terminals** and run the following commands:

## Terminal 1 — MongoDB

```
mongod
```

## Terminal 2 — ML API

```
cd ml
python app.py
```

## Terminal 3 — Backend Server

```
cd server
npm run dev
```

## Terminal 4 — Frontend

```
cd client
npm start
```

---

# Open Application

Open browser and go to:

```
http://localhost:3000
```

Register → Login → Run LCA → Enter values → Predict → Save Report

---

# How The System Works

```
React → Node → Flask → ML Model
                     ↓
                  MongoDB
```

1. User enters material values in React UI
2. React sends data to Node backend
3. Node sends data to Flask ML API
4. ML model predicts environmental impact
5. Result sent back to frontend
6. Report saved in MongoDB

---

# Important Notes

* node_modules folders are not uploaded to GitHub.
* Run `npm install` in client and server folders after cloning.
* MongoDB must be running before starting backend.
* Train model only once using `train_model.py`.

---

# Commands Summary

| Service  | Command                 |
| -------- | ----------------------- |
| MongoDB  | mongod                  |
| ML API   | cd ml → python app.py   |
| Backend  | cd server → npm run dev |
| Frontend | cd client → npm start   |

---

# Author

Project Name: CirraLCA
Type: ML + MERN Stack Web Application
Purpose: Life Cycle Assessment Prediction System
Course: B.Tech Cloud Computing

