import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { 
  FiCalendar, 
  FiUsers, 
  FiBook, 
  FiHome, 
  FiClock, 
  FiSettings,
  FiGrid,
  FiFileText,
  FiSearch
} from 'react-icons/fi';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <FiGrid />, route: '/admin/dashboard' },
    { id: 'departments', label: 'Departments', icon: <FiBook />, route: '/admin/manage/departments' },
    { id: 'courses', label: 'Courses', icon: <FiBook />, route: '/admin/manage/courses' },
    { id: 'years', label: 'Years', icon: <FiBook />, route: '/admin/manage/years' },
    { id: 'semesters', label: 'Semesters', icon: <FiBook />, route: '/admin/manage/semesters' },
    { id: 'sections', label: 'Sections', icon: <FiUsers />, route: '/admin/manage/sections' },
    { id: 'subjects', label: 'Subjects', icon: <FiBook />, route: '/admin/manage/subjects' },
    { id: 'faculty', label: 'Faculty', icon: <FiUsers />, route: '/admin/manage/faculty' },
    { id: 'students', label: 'Students', icon: <FiUsers />, route: '/admin/manage/students' },
    { id: 'classrooms', label: 'Classrooms', icon: <FiHome />, route: '/admin/manage/classrooms' },
    { id: 'timeslots', label: 'Time Slots', icon: <FiClock />, route: '/admin/manage/timeslots' },
    { id: 'timetable-generator', label: 'Generate Timetable', icon: <FiCalendar />, route: '/admin/timetable/generator' },
    { id: 'timetable-editor', label: 'Edit Timetable', icon: <FiFileText />, route: '/admin/timetable/editor' },
    { id: 'room-availability', label: 'Room Availability', icon: <FiSearch />, route: '/admin/room-availability' },
  ];

  const stats = [
    { label: 'Total Departments', value: '0', color: 'from-blue-500 to-blue-600' },
    { label: 'Total Courses', value: '0', color: 'from-orange-500 to-orange-600' },
    { label: 'Total Faculty', value: '0', color: 'from-purple-500 to-purple-600' },
    { label: 'Total Students', value: '0', color: 'from-green-500 to-green-600' },
  ];

  return (
    <Layout title="Admin Dashboard" showLogout={true} logoutRedirect="/admin">
      <div className="min-h-screen bg-gray-50">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 text-white shadow-lg transform transition-all hover:scale-105`}
            >
              <p className="text-white/80 text-sm mb-2">{stat.label}</p>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions Grid */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.slice(1).map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.route)}
                className="flex items-center gap-4 p-4 bg-white border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-all transform hover:scale-105 text-left group"
              >
                <div className="text-2xl text-gray-600 group-hover:text-orange-600 transition-colors">
                  {item.icon}
                </div>
                <span className="font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activity</h2>
          <p className="text-gray-500">No recent activity to display.</p>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;

