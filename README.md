# 🏏 Cricket Matching App (MERN Stack)

A full-stack cricket analysis and matching application built using **MongoDB, Express.js, React, and Node.js (MERN)**.  
This system calculates player statistics, match results, points table, and provides an interactive UI for cricket analytics.

---

## 🚀 Features

### 🔹 Frontend (React)
- Live points table display  
- Player statistics (Runs, Balls, Strike Rate, Wickets, Economy, etc.)  
- Tournament & team-wise analysis  
- Clean UI with React components  
- API integration with backend  
- Cricket match visualization  

### 🔹 Backend (Node.js + Express)
- REST APIs for:
  - `/api/points-table`
  - `/api/player-stats`
  - `/api/tournaments`
- Stats calculation from match data  
- Dynamic NRR calculation  
- Data aggregation and filtering  
- JSON-based responses  

---

## 📁 Folder Structure

```
cricket_full_project/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── routes/ (if any)
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── App.js
│   ├── index.js
│   └── package.json
│
└── README.md
```

---

## 🛠️ Tech Stack

### **Frontend**
- React.js  
- CSS  
- Axios (for API calls)  

### **Backend**
- Node.js  
- Express.js  
- JavaScript ES6  

### **Other**
- Git & GitHub  
- VSCode  
- JSON-based data storage  

---

## 📦 Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/Himankgoswami/himank-goswami-Lab-cricket-matching-App.git
cd cricket_full_project
```

### 2️⃣ Install backend dependencies
```bash
cd backend
npm install
npm start
```

### 3️⃣ Install frontend dependencies
```bash
cd ../frontend
npm install
npm start
```

---

## 🔥 API Endpoints

### **GET – Points Table**
```
/api/tournaments/:id/points-table
```

### **GET – Player Statistics**
```
/api/player-stats
```

### **GET – Tournament List**
```
/api/tournaments
```

---

## 📊 Calculations Done

- Net Run Rate (NRR)
- Points calculation (Win/Loss)
- Strike rate
- Economy rate
- Balls, overs breakdown
- Team ranking logic

---

## 📝 TODO (Future Enhancements)
- Add MongoDB Database  
- Admin dashboard  
- JWT Auth  
- Live scoreboard  
- Graph charts for stats  
- Deployment on Render/Netlify  

---

## 🤝 Contributing
Pull requests are welcome!  
Create a new branch and submit a PR.

---

## 📧 Contact
**Himank Goswami**  
For queries: open an issue on GitHub.

---

## ⭐ If you like this project, don't forget to star the repo!
