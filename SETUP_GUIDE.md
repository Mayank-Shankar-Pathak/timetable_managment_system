# Quick Setup Guide

## Step-by-Step Instructions

### 1. Database Setup

```sql
CREATE DATABASE timetable_db;
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from ENV_SETUP.md or create manually)
# Edit .env with your MySQL credentials

# Seed the database
npm run seed

# Start the server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

Frontend will run on `http://localhost:3000`

## Default Login Credentials

After running `npm run seed` in the backend:

- **Admin**: `admin@college.edu` / `admin123`
- **Student**: `student1@college.edu` / `student123`
- **Faculty**: `john.smith@college.edu` / `faculty123`

## Testing the API

### Admin Login
```bash
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@college.edu","password":"admin123"}'
```

### Get Timetable
```bash
curl http://localhost:5000/api/timetable?sectionId=1
```

### Get Room Availability
```bash
curl http://localhost:5000/api/room/CS101/availability?day=Monday
```

## Troubleshooting

1. **Database connection error**: Check MySQL is running and credentials in `.env` are correct
2. **Port already in use**: Change PORT in backend `.env` or kill the process using port 5000/3000
3. **Module not found**: Run `npm install` in both backend and frontend directories
4. **CORS errors**: Ensure backend is running before starting frontend

