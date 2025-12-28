import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../utils/api';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';

const FacultyLogin = () => {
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
      console.log('Faculty login response:', response.data);
      
      if (response && response.data && response.data.success) {
        const user = response.data.user;
        
        // Verify user is faculty
        if (user.role !== 'faculty') {
          setError('This portal is for faculty members only. Please use the Student/Faculty portal.');
          return;
        }
        
        if (response.data.token && user) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(user));
          console.log('Faculty login successful, navigating to dashboard');
          setTimeout(() => {
            navigate('/faculty/dashboard', { replace: true });
          }, 100);
        } else {
          setError('Login failed. Missing token or user data in response.');
        }
      } else {
        setError('Login failed. Invalid response from server.');
      }
    } catch (err) {
      console.error('Faculty login error:', err);
      console.error('Error response:', err.response?.data);
      if (err.response) {
        const errorMsg = err.response.data?.message || err.response.data?.error || 'Login failed. Please check your credentials.';
        if (err.response.status === 401) {
          setError(`${errorMsg} Make sure the database is seeded. Run: cd backend && npm run seed`);
        } else {
          setError(errorMsg);
        }
      } else if (err.request) {
        setError('Cannot connect to server. Please make sure the backend is running on http://localhost:5000');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <FiLogIn className="text-white text-3xl" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Faculty Portal
          </h1>
          <p className="text-gray-600">JKLU Faculty Login</p>
          <Link to="/" className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block">
            ← Back to Home
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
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
                className="jklu-input pl-10"
                placeholder="faculty@jklu.edu.in"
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
                className="jklu-input pl-10"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="jklu-spinner w-5 h-5"></div>
                Signing in...
              </>
            ) : (
              <>
                <FiLogIn /> Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Default: john.smith@college.edu / faculty123</p>
        </div>
      </div>
    </div>
  );
};

export default FacultyLogin;

