# College Timetable Management System - Backend

A Node.js + Express backend API for managing college timetables with MySQL database.

## Features

- RESTful API with JWT authentication
- Role-based access control (Admin, Student, Faculty)
- Conflict detection for timetable entries
- MySQL database with Sequelize ORM
- Input validation and error handling
- CORS enabled for frontend integration

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Database

Create a MySQL database:

```sql
CREATE DATABASE timetable_db;
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=timetable_db
DB_USER=root
DB_PASSWORD=your_password_here
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
```

### 4. Run Database Migrations

The application will automatically create tables on first run. Alternatively, you can run:

```bash
npm run start
```

### 5. Seed Sample Data

To populate the database with sample data:

```bash
npm run seed
```

This will create:
- Departments, Courses, Years, Semesters, Sections
- Subjects, Faculty, Students
- Classrooms, Time Slots
- Sample timetable entries
- Default admin and user accounts

**Default Credentials:**
- Admin: `admin@college.edu` / `admin123`
- Student: `student1@college.edu` / `student123`
- Faculty: `john.smith@college.edu` / `faculty123`

## Running the Server

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm run start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication

- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/user/login` - User login (student/faculty)
- `POST /api/auth/user/register` - User registration

### Meta Data

- `GET /api/meta/departments` - Get all departments
- `GET /api/meta/courses?departmentId=` - Get courses by department
- `GET /api/meta/years?courseId=` - Get years by course
- `GET /api/meta/semesters?yearId=` - Get semesters by year
- `GET /api/meta/sections?semId=` - Get sections by semester
- `GET /api/meta/subjects?semId=` - Get subjects by semester
- `GET /api/meta/timeslots` - Get all time slots

### Admin (Requires Admin Token)

- `POST /api/admin/timetable` - Create timetable entry (with conflict checking)

### Public/User

- `GET /api/timetable?courseId=&yearId=&semId=&sectionId=` - Get timetable entries
- `GET /api/room/:roomNo/availability?day=` - Get room availability
- `GET /api/faculty/:facultyId/timetable` - Get faculty timetable

## API Usage Examples

### Admin Login

```bash
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@college.edu","password":"admin123"}'
```

### Create Timetable Entry (Admin)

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

### Get Room Availability

```bash
curl http://localhost:5000/api/room/CS101/availability?day=Monday
```

## Conflict Detection

The system automatically checks for conflicts when creating timetable entries:

1. **Section Conflict**: Same section cannot have two classes at the same time slot on the same day
2. **Faculty Conflict**: Same faculty cannot teach two classes at the same time slot on the same day
3. **Room Conflict**: Same room cannot be booked for two classes at the same time slot on the same day

If conflicts are detected, the API returns a 409 status with details about the conflicts.

## Project Structure

```
backend/
├── models/          # Sequelize models
├── routes/          # API route handlers
├── middleware/      # Authentication middleware
├── scripts/         # Seed scripts
├── server.js        # Entry point
└── package.json
```

## Troubleshooting

1. **Database Connection Error**: Check your MySQL credentials in `.env`
2. **Port Already in Use**: Change `PORT` in `.env` or stop the process using port 5000
3. **JWT Errors**: Ensure `JWT_SECRET` is set in `.env`

## License

ISC

