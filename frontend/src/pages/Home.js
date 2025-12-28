import React from 'react';
import { Link } from 'react-router-dom';
import { FiShield, FiUsers, FiUser, FiArrowRight } from 'react-icons/fi';

const Home = () => {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4" style={{
      background: 'linear-gradient(135deg, #FFFFFF 40%, #F9FAFB 60%)'
    }}>
      <div className="max-w-6xl w-full">
        <div className="text-center mb-12">
          <div className="mb-4">
            <h1 className="text-5xl md:text-6xl font-bold mb-2" style={{
              background: 'linear-gradient(135deg, #1E40AF 0%, #F97316 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              JKLU Timetable Management
            </h1>
            <p className="text-2xl text-gray-600 font-semibold">JK Lakshmipat University</p>
          </div>
          <p className="text-xl text-gray-600 mb-8">
            Choose your portal to get started
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Admin Portal Card */}
          <Link
            to="/admin"
            className="group bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-orange-500"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                <FiShield className="text-white text-4xl" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                Admin Portal
              </h2>
              <p className="text-gray-600 mb-6 text-sm">
                Full administrative access. Manage all academic components, generate timetables, and oversee the system.
              </p>
              <div className="flex items-center text-orange-600 font-semibold group-hover:gap-3 transition-all">
                <span>Access Admin Portal</span>
                <FiArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
              <div className="mt-4 text-xs text-gray-500">
                <p>admin@college.edu / admin123</p>
              </div>
            </div>
          </Link>

          {/* Faculty Portal Card */}
          <Link
            to="/faculty"
            className="group bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-blue-500"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                <FiUser className="text-white text-4xl" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                Faculty Portal
              </h2>
              <p className="text-gray-600 mb-6 text-sm">
                View your personalized teaching schedule, search timetables, and check room availability.
              </p>
              <div className="flex items-center text-blue-600 font-semibold group-hover:gap-3 transition-all">
                <span>Access Faculty Portal</span>
                <FiArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
              <div className="mt-4 text-xs text-gray-500">
                <p>john.smith@college.edu / faculty123</p>
              </div>
            </div>
          </Link>

          {/* Student Portal Card */}
          <Link
            to="/portal/timetable"
            className="group bg-white rounded-2xl shadow-xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-purple-500"
          >
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                <FiUsers className="text-white text-4xl" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                Student Portal
              </h2>
              <p className="text-gray-600 mb-6 text-sm">
                Search timetables by course, year, semester, and section. No login required for public access.
              </p>
              <div className="flex items-center text-purple-600 font-semibold group-hover:gap-3 transition-all">
                <span>Access Student Portal</span>
                <FiArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
              </div>
              <div className="mt-4 text-xs text-gray-500">
                <p>Public access - No login required</p>
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-12 text-center text-gray-600 text-sm">
          <p>Select a portal above to continue</p>
        </div>
      </div>
    </div>
  );
};

export default Home;

