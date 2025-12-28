import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';

const AdminLogin = () => {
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
      const response = await authAPI.adminLogin(email, password);
      console.log('Admin login response:', response.data);
      
      if (response && response.data && response.data.success) {
        if (response.data.token && response.data.admin) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify({ ...response.data.admin, role: 'admin' }));
          console.log('Admin login successful, navigating to dashboard');
          // Use setTimeout to ensure state is updated before navigation
          setTimeout(() => {
            navigate('/admin/dashboard', { replace: true });
          }, 100);
        } else {
          setError('Login failed. Missing token or user data in response.');
        }
      } else {
        setError('Login failed. Invalid response from server.');
      }
    } catch (err) {
      console.error('Admin login error:', err);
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
    <div className="min-h-screen bg-white flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #FFFFFF 40%, #E0E7FF 60%)' }}>
      <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 max-w-md w-full transform transition-all hover:scale-[1.02] border border-gray-100">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-jklu-blue to-jklu-blue-dark flex items-center justify-center">
              <FiLogIn className="text-white text-2xl" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-jklu-gray-dark mb-2">
            Admin Portal
          </h1>
          <p className="text-jklu-gray-light">Sign in to manage the timetable system</p>
          <Link to="/" className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block">
            ← Back to Home
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 animate-fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-jklu-gray-dark font-medium mb-2">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-jklu-gray-light" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jklu-blue focus:border-transparent transition-all"
                placeholder="admin@college.edu"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-jklu-gray-dark font-medium mb-2">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-jklu-gray-light" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jklu-blue focus:border-transparent transition-all"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-jklu-orange to-jklu-orange-dark text-white py-3 rounded-lg font-semibold hover:from-jklu-orange-dark hover:to-jklu-orange transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
          >
            {loading ? 'Signing in...' : (
              <>
                <FiLogIn /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-jklu-gray-light">
          <p>Default: admin@college.edu / admin123</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
