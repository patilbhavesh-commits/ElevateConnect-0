# ElevateConnect

A comprehensive **College Placement Management System** that bridges the gap between students and campus placement opportunities.

## 🎯 Features

### For Students
- View and apply to placement drives
- Track application status (Applied → Shortlisted → Interviewed → Selected/Rejected)
- Rejection analysis with personalized improvement suggestions
- Profile management (resume, skills, CGPA)
- Real-time chat with alumni mentors
- Interview question bank
- Analytics dashboard

### For TPO (Training & Placement Officer)
- Approve/reject placement drives
- Manage students (view, ban, activate)
- Course management & assignment
- Comprehensive analytics dashboard

### For HR
- Create and manage placement drives
- View applications and update statuses
- Track eligible students

### For Alumni
- Mentorship via chat
- Share interview experiences & questions

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS, Framer Motion, Recharts |
| **Backend** | Java 17, Spring Boot 3.2.2, Spring Security, Spring Data JPA |
| **Database** | H2 (dev) / MySQL (prod) |
| **Auth** | JWT (jjwt 0.11.5) + BCrypt |
| **Email** | Spring Boot Mail (SMTP) |
| **Deploy** | Vercel (frontend) + Docker/Railway (backend) |

## 📁 Project Structure

```
projectElevatePP/
├── frontend/                  # React + TypeScript frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # React contexts (User, Theme)
│   │   ├── pages/             # Page components (17 pages)
│   │   └── services/          # API service layer
│   └── vite.config.ts
├── backend/                   # Spring Boot backend
│   ├── src/main/java/com/elevateconnect/
│   │   ├── config/            # Security, JWT, CORS, Seeder
│   │   ├── controller/        # REST controllers (11)
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── model/             # JPA entities & enums
│   │   ├── repository/        # Spring Data repositories
│   │   └── service/           # Business logic services
│   └── pom.xml
└── database/
    └── schema.sql             # MySQL production schema
```

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL Server (for production only — dev uses H2)

### Setup

1. **Start the backend** (runs on port 8089, uses embedded H2 database):
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   H2 Console: http://localhost:8089/h2-console

2. **Start the frontend** (runs on port 5173):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Default Admin Account** (auto-seeded):
   - Email: `econnectelevate@gmail.com`
   - Password: `Admin@123`

## 📡 API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/signup` | User registration |
| `POST /api/auth/signin` | User login (returns JWT) |
| `PUT /api/auth/profile` | Update profile |
| `GET /api/drives` | List approved placement drives |
| `GET /api/drives/active` | List active (not expired) drives |
| `POST /api/drives` | Create drive (HR/Admin) |
| `GET /api/applications/user/{id}` | Get user applications |
| `POST /api/applications/apply` | Apply to a drive |
| `PUT /api/applications/{id}/status` | Update application status (TPO/Admin/HR) |
| `GET /api/analytics/stats` | Student analytics |
| `GET /api/analytics/tpo-stats` | TPO analytics dashboard |
| `GET /api/tpo/drives/pending` | Pending drives for approval |
| `PUT /api/tpo/drives/{id}/approve` | Approve drive |
| `GET /api/chat/conversation/{id}` | Chat messages |
| `POST /api/chat/send` | Send chat message |
| `GET /api/improvements/user/{id}` | Improvement plans |

## 👥 User Roles

| Role | Capabilities |
|------|-------------|
| **STUDENT** | Apply to drives, view analytics, chat with alumni, complete improvements |
| **ADMIN** | Full system access |
| **TPO** | Approve drives, manage students & courses, analytics |
| **ALUMNI** | Mentorship via chat, share interview questions |
| **HR** | Create drives, manage own drives, view applications |

## 📄 License

MIT

