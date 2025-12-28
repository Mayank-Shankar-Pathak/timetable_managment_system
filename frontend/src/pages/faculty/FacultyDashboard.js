import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { FiCalendar, FiSearch, FiHome, FiDownload } from 'react-icons/fi';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      navigate('/faculty');
      return;
    }
    
    // Verify user is faculty
    if (user.role !== 'faculty') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/faculty');
      return;
    }
  }, [navigate]);

  const cards = [
    {
      title: 'My Timetable',
      description: 'View your personalized teaching schedule',
      icon: <FiCalendar className="text-4xl" />,
      onClick: () => navigate('/faculty/timetable'),
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Search Timetables',
      description: 'Search timetables by course, year, and semester',
      icon: <FiSearch className="text-4xl" />,
      onClick: () => navigate('/faculty/search'),
      color: 'from-orange-500 to-orange-600'
    },
    {
      title: 'Room Availability',
      description: 'Check room availability at any time',
      icon: <FiHome className="text-4xl" />,
      onClick: () => navigate('/faculty/room-availability'),
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Download PDF',
      description: 'Download your timetable as PDF',
      icon: <FiDownload className="text-4xl" />,
      onClick: () => navigate('/faculty/download'),
      color: 'from-green-500 to-green-600'
    }
  ];

  return (
    <Layout title="Faculty Dashboard" showLogout={true} logoutRedirect="/faculty">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Welcome, {user.profile?.name || user.email || 'Faculty'}
        </h2>
        <p className="text-gray-600">
          {user.profile?.email && `Email: ${user.profile.email}`}
          {user.profile?.employeeId && ` | Employee ID: ${user.profile.employeeId}`}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((card, index) => (
          <div
            key={index}
            onClick={card.onClick}
            className={`bg-gradient-to-br ${card.color} p-6 rounded-xl shadow-lg cursor-pointer transform transition-all duration-200 hover:scale-105 hover:shadow-2xl text-white`}
          >
            <div className="flex items-center gap-4 mb-4">
              {card.icon}
              <h3 className="text-2xl font-bold">{card.title}</h3>
            </div>
            <p className="text-white/90">{card.description}</p>
          </div>
        ))}
      </div>
    </Layout>
  );
};

export default FacultyDashboard;

