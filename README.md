# 🏥 Resident Care House Platform

**Resident Care House** is a professional-grade, AI-powered elderly care and wellness monitoring platform designed for care homes and clinical caregivers. It leverages passive health tracking, behavioral analytics, and automated symptom detection to provide real-time wellness insights and emergency alerts.

![License](https://img.shields.io/badge/Status-Production--Ready-success)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Tailwind-61dafb)

---

## 🚀 Core Features

### 🩺 Health & Clinical Monitoring
*   **Real-time Vitals Tracking**: Monitor heart rate, blood pressure, and oxygen saturation.
*   **Symptom Detection**: Intelligent tracking of clinical symptoms (Shortness of Breath, Confusion, Chest Pain, etc.).
*   **Health Logs**: Daily logging of sleep quality, activity levels (steps/gait), and vitals.

### 🧠 AI Wellness Insights
*   **Wellness Scoring**: Automated calculation of resident wellness scores using clinical thresholds.
*   **Predictive Analytics**: Early identification of health decline patterns (e.g., Pneumonia or UTI indicators).
*   **Biological Age Estimation**: Analysis of activity and vitals vs. chronological age.

### 🔔 Smart Alert Engine
*   **Automated Alerts**: Real-time critical alerts for abnormal vitals or reported clinical emergencies.
*   **Severity Levels**: Categorization of alerts into Critical, Warning, and Info for prioritized care.
*   **Resolution Workflow**: Track who resolved an alert and when.

### 📊 Facility Management
*   **Dashboard Overview**: High-level facility metrics, occupancy rates, and global wellness scores.
*   **Resident Management**: Multi-step clinical onboarding for new residents.
*   **Role-Based Access**: Secure portals for Admins, Caregivers, and Family Members.

---

## 🛠 Tech Stack

### Frontend
*   **React 19** with **Vite**
*   **Tailwind CSS v3** (Custom Healthcare Theme)
*   **Framer Motion** (Premium Animations)
*   **Recharts** (Health Trends & Analytics)
*   **Zustand** (Global State Management)
*   **Lucide React** (Modern Iconography)

### Backend
*   **Node.js** & **Express**
*   **JWT (JSON Web Tokens)**: Secure HTTP-Only Cookie Auth
*   **Bcryptjs**: Industrial-grade password hashing
*   **In-Memory JSON Store**: Scalable file-based persistence (No external DB required for demo)
*   **Nodemailer**: Integrated with Ethereal Email for password recovery.

---

## 📦 Installation & Setup

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16.x or later)
*   npm or yarn

### 1. Clone & Setup
```bash
# Navigate to project
cd resident-care-house

# Setup Server
cd server
npm install
node seed/seedData.js  # Optional: Seed demo data
node server.js

# Setup Client (New Terminal)
cd client
npm install
npm run dev
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@carehouse.nhs.uk` | `Admin@123` |
| **Caregiver** | `sarah.nurse@carehouse.nhs.uk` | `Nurse@123` |
| **Family Member** | `family@example.com` | `Family@123` |

---

## 📂 Project Structure

```
resident-care-house/
├── client/              # React Frontend (Vite)
│   ├── src/
│   │   ├── components/  # Layout & UI components
│   │   ├── pages/       # Dashboard, Residents, Alerts, etc.
│   │   ├── store/       # Zustand state management
│   │   └── services/    # Axios API configuration
├── server/              # Node.js/Express Backend
│   ├── config/          # DB and Env config
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth & Security
│   ├── routes/          # API Endpoints
│   ├── services/        # AI Engine & Alert Logic
│   └── data.json        # Persistent JSON store
└── README.md
```

---

## 🛡 Security & Compliance
*   **UK GDPR Compliant** design patterns.
*   **NHS-inspired UI/UX** for clinical familiarity.
*   **JWT Token Rotation** and secure cookie handling.
*   **Rate Limiting** on authentication and API endpoints.

---

Developed with ❤️ by **Resident Care House Team**.
