# College Timetable Management System - Frontend

A React-based frontend application for the College Timetable Management System.

## Features

- Modern, responsive UI with Tailwind CSS
- Two separate portals:
  - **Admin Portal**: Manage timetable entries
  - **Student/Faculty Portal**: View timetables and room availability
- Beautiful gradient design (blue → purple)
- Smooth animations and transitions
- Poppins/Inter fonts
- Feather icons

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API URL

Create a `.env` file in the `frontend` directory (optional):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

If not set, it defaults to `http://localhost:5000/api`

### 3. Start Development Server

```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## Available Scripts

- `npm start` - Start development server (port 3000)
- `npm build` - Build for production
- `npm test` - Run tests

## Application Routes

### Admin Portal
- `/admin` - Admin login page
- `/admin/dashboard` - Admin dashboard with timetable creation

### Student/Faculty Portal
- `/portal` - User login page
- `/portal/dashboard` - User dashboard
- `/portal/timetable` - Search and view timetables
- `/portal/room-availability` - Check room availability

## Default Login Credentials

After seeding the database:

**Admin:**
- Email: `admin@college.edu`
- Password: `admin123`

**Student:**
- Email: `student1@college.edu`
- Password: `student123`

**Faculty:**
- Email: `john.smith@college.edu`
- Password: `faculty123`

## Features Overview

### Admin Portal

1. **Create Timetable Entry**
   - Select day, department, course, year, semester, section
   - Choose subject, faculty, room, and time slot
   - Automatic conflict detection (section, faculty, room conflicts)
   - Real-time error messages

### Student/Faculty Portal

1. **Search Timetable**
   - Filter by department, course, year, semester
   - View timetable in a weekly grid format
   - Shows subject, faculty, and room for each time slot

2. **Room Availability**
   - Check availability of any room
   - Filter by specific day or view all days
   - Visual indicators for available/booked slots

## Project Structure

```
frontend/
├── public/          # Static files
├── src/
│   ├── components/ # Reusable components
│   ├── pages/      # Page components
│   ├── utils/      # API utilities
│   ├── App.js      # Main app component
│   └── index.js    # Entry point
├── package.json
└── tailwind.config.js
```

## Styling

The application uses Tailwind CSS with custom configuration:
- Gradient backgrounds (blue → purple → pink)
- Rounded cards with shadows
- Smooth hover effects and transitions
- Responsive design for mobile and desktop

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Troubleshooting

1. **API Connection Error**: Ensure the backend server is running on port 5000
2. **CORS Errors**: Check backend CORS configuration
3. **Build Errors**: Clear `node_modules` and reinstall dependencies

## License

ISC

