import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';

const PortalLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.userLogin(email, password);
      console.log('User login response:', response.data);
      
      if (response && response.data && response.data.success) {
        if (response.data.token && response.data.user) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          console.log('User login successful, navigating to dashboard');
          // Use setTimeout to ensure state is updated before navigation
          setTimeout(() => {
            navigate('/portal/dashboard', { replace: true });
          }, 100);
        } else {
          setError('Login failed. Missing token or user data in response.');
        }
      } else {
        setError('Login failed. Invalid response from server.');
      }
    } catch (err) {
      console.error('User login error:', err);
      console.error('Error response:', err.response?.data);
      if (err.response) {
        // Server responded with error
        const errorMsg = err.response.data?.message || err.response.data?.error || 'Login failed. Please check your credentials.';
        if (err.response.status === 401) {
          setError(`${errorMsg} Make sure the database is seeded. Run: cd backend && npm run seed`);
        } else {
          setError(errorMsg);
        }
      } else if (err.request) {
        // Request was made but no response received
        setError('Cannot connect to server. Please make sure the backend is running on http://localhost:5000');
      } else {
        // Something else happened
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full transform transition-all hover:scale-105">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Student & Faculty Portal
          </h1>
          <p className="text-gray-600">Sign in to view your timetable</p>
          <Link to="/" className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block">
            ← Back to Home
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="student@college.edu"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? 'Signing in...' : (
              <>
                <FiLogIn /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <p className="mb-2">Student: student1@college.edu / student123</p>
          <p>Faculty: john.smith@college.edu / faculty123</p>
        </div>

        <div className="mt-4 text-center text-sm text-gray-600">
          New user?{' '}
          <Link to="/portal/signup" className="text-blue-600 font-semibold">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PortalLogin;

