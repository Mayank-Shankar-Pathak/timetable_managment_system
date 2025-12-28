import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';

// Admin Portal
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDepartments from './pages/admin/ManageDepartments';
import ManageCourses from './pages/admin/ManageCourses';
import ManageSubjects from './pages/admin/ManageSubjects';
import ManageTimeSlots from './pages/admin/ManageTimeSlots';
import TimetableGenerator from './pages/admin/TimetableGenerator';
import TimetableEditor from './pages/admin/TimetableEditor';
import AdminRoomAvailability from './pages/admin/AdminRoomAvailability';

// Faculty Portal
import FacultyLogin from './pages/faculty/FacultyLogin';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyTimetable from './pages/faculty/FacultyTimetable';

// Student/General Portal
import PortalLogin from './pages/PortalLogin';
import PortalDashboard from './pages/PortalDashboard';
import PortalSignup from './pages/PortalSignup';
import SearchTimetable from './pages/SearchTimetable';
import RoomAvailability from './pages/RoomAvailability';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        
        {/* Admin Portal Routes */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/manage/departments" element={<ManageDepartments />} />
        <Route path="/admin/manage/courses" element={<ManageCourses />} />
        <Route path="/admin/manage/subjects" element={<ManageSubjects />} />
        <Route path="/admin/manage/timeslots" element={<ManageTimeSlots />} />
        <Route path="/admin/timetable/generator" element={<TimetableGenerator />} />
        <Route path="/admin/timetable/editor" element={<TimetableEditor />} />
        <Route path="/admin/room-availability" element={<AdminRoomAvailability />} />
        
        {/* Faculty Portal Routes */}
        <Route path="/faculty" element={<FacultyLogin />} />
        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
        <Route path="/faculty/timetable" element={<FacultyTimetable />} />
        <Route path="/faculty/search" element={<SearchTimetable />} />
        <Route path="/faculty/room-availability" element={<RoomAvailability />} />
        
        {/* Student/General Portal Routes */}
        <Route path="/portal" element={<PortalLogin />} />
        <Route path="/portal/dashboard" element={<PortalDashboard />} />
        <Route path="/portal/signup" element={<PortalSignup />} />
        <Route path="/portal/timetable" element={<SearchTimetable />} />
        <Route path="/portal/room-availability" element={<RoomAvailability />} />
      </Routes>
    </Router>
  );
}

export default App;

