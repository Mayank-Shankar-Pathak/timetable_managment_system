# College Timetable Management System

A full-stack web application for managing college timetables with MySQL database, Node.js backend, and React frontend.

## 🚀 Quick Start Guide

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Step 1: Database Setup

Create a MySQL database:

```sql
CREATE DATABASE timetable_db;
```

### Step 2: Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=timetable_db
DB_USER=root
DB_PASSWORD=your_password_here
JWT_SECRET=your_secret_key_here
```

### Step 3: Seed Database

```bash
cd backend
npm run seed
```

This creates sample data and default accounts:
- **Admin**: `admin@college.edu` / `admin123`
- **Student**: `student1@college.edu` / `student123`
- **Faculty**: `john.smith@college.edu` / `faculty123`

### Step 4: Start Backend Server

```bash
cd backend
npm run dev
```

Backend runs on `http://localhost:5000`

### Step 5: Start Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

## 📁 Project Structure

```
DBMS_website/
├── backend/          # Node.js + Express API
│   ├── models/       # Sequelize models
│   ├── routes/       # API routes
│   ├── middleware/   # Auth middleware
│   ├── scripts/      # Seed scripts
│   └── server.js     # Entry point
├── frontend/         # React application
│   ├── src/
│   │   ├── pages/    # Page components
│   │   ├── components/ # Reusable components
│   │   └── utils/    # API utilities
│   └── public/
└── README.md
```

## 🔑 Default Login Credentials

After seeding:

- **Admin Portal** (`/admin`): `admin@college.edu` / `admin123`
- **Student Portal** (`/portal`): `student1@college.edu` / `student123`
- **Faculty Portal** (`/portal`): `john.smith@college.edu` / `faculty123`

## 🎯 Features

### Admin Portal
- Create timetable entries
- Automatic conflict detection (section, faculty, room conflicts)
- Manage all entities

### Student/Faculty Portal
- Search timetables by course/year/semester
- View weekly timetable grid
- Check room availability

## 📡 API Endpoints

### Authentication
- `POST /api/auth/admin/login`
- `POST /api/auth/user/login`
- `POST /api/auth/user/register`

### Meta Data
- `GET /api/meta/departments`
- `GET /api/meta/courses?departmentId=`
- `GET /api/meta/years?courseId=`
- `GET /api/meta/semesters?yearId=`
- `GET /api/meta/sections?semId=`
- `GET /api/meta/subjects?semId=`
- `GET /api/meta/timeslots`

### Admin
- `POST /api/admin/timetable` (requires admin token)

### Public
- `GET /api/timetable?courseId=&yearId=&semId=&sectionId=`
- `GET /api/room/:roomNo/availability?day=`
- `GET /api/faculty/:facultyId/timetable`

## 🧪 Testing API with cURL

### Admin Login
```bash
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@college.edu","password":"admin123"}'
```

### Create Timetable (with token)
```bash
curl -X POST http://localhost:5000/api/admin/timetable \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "day": "Monday",
    "sectionId": 1,
    "subjectId": 1,
    "facultyId": 1,
    "roomNo": "CS101",
    "timeSlotId": 1
  }'
```

### Get Timetable
```bash
curl http://localhost:5000/api/timetable?sectionId=1
```

## 🛠️ Development

### Backend
```bash
cd backend
npm run dev    # Development with auto-reload
npm run start  # Production
npm run seed   # Seed database
```

### Frontend
```bash
cd frontend
npm start      # Development server (port 3000)
npm run build  # Production build
```

## 📝 Notes

- Backend automatically creates database tables on first run
- JWT tokens expire after 7 days (configurable)
- Conflict detection prevents double-booking of sections, faculty, or rooms
- CORS is enabled for frontend integration

## 🐛 Troubleshooting

1. **Database connection fails**: Check MySQL credentials in `backend/.env`
2. **Port already in use**: Change ports in `.env` (backend) or `package.json` (frontend)
3. **CORS errors**: Ensure backend is running and CORS is configured
4. **Build errors**: Clear `node_modules` and reinstall

## 📄 License

ISC

