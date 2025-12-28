import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { FiHome, FiSearch } from 'react-icons/fi';

const PortalDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      navigate('/portal');
      return;
    }
    
    // Verify user is not admin (should be student or faculty)
    if (user.role === 'admin') {
      // User is admin, redirect to admin portal
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/admin');
      return;
    }
  }, [navigate]);

  const cards = [
    {
      title: 'Search Timetable',
      description: 'View timetable by course, year, and semester',
      icon: <FiSearch className="text-4xl" />,
      onClick: () => navigate('/portal/timetable'),
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Room Availability',
      description: 'Check room availability for any day',
      icon: <FiHome className="text-4xl" />,
      onClick: () => navigate('/portal/room-availability'),
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <Layout title="Dashboard" showLogout={true}>
      <div className="mb-6">
        <p className="text-gray-600">Welcome, {user.email || 'User'}</p>
        <p className="text-sm text-gray-500">Role: {user.role || 'N/A'}</p>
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

export default PortalDashboard;

