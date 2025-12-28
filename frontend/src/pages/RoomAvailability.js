import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { roomAPI } from '../utils/api';
import { FiArrowLeft, FiHome, FiCheck, FiX } from 'react-icons/fi';

const RoomAvailability = () => {
  const navigate = useNavigate();
  const [roomNo, setRoomNo] = useState('');
  const [day, setDay] = useState('');
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleSearch = async () => {
    if (!roomNo) {
      setError('Please enter a room number');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await roomAPI.getAvailability(roomNo, day);
      setAvailability(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load room availability');
      setAvailability(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Room Availability" showLogout={true}>
      <button
        onClick={() => navigate('/portal/dashboard')}
        className="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
      >
        <FiArrowLeft /> Back to Dashboard
      </button>

      <div className="bg-gray-50 rounded-xl p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <FiHome /> Check Room Availability
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Room Number</label>
            <input
              type="text"
              value={roomNo}
              onChange={(e) => setRoomNo(e.target.value)}
              placeholder="e.g., CS101"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Day (Optional)</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Days</option>
              {days.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="w-full md:w-auto px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Check Availability'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {availability && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-2xl font-bold mb-2">Room {availability.roomNo}</h3>
          <p className="text-sm text-gray-500 mb-4">
            Showing availability for {availability.day === 'all' ? 'all days' : availability.day}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-600">Capacity</p>
              <p className="text-lg font-semibold">{availability.capacity}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Building</p>
              <p className="text-lg font-semibold">{availability.building || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Day</p>
              <p className="text-lg font-semibold">{availability.day}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                  <th className="p-4 text-left">Time Slot</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {availability.timeSlots.map(slot => {
                  const showAllDays = availability.day === 'all';
                  const bookedDays = slot.bookedDays || [];
                  const isAvailable = showAllDays ? bookedDays.length === 0 : slot.available;

                  return (
                    <tr key={slot.timeSlotId} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-medium">
                        {slot.startTime.substring(0, 5)} - {slot.endTime.substring(0, 5)}
                      </td>
                      <td className="p-4 text-center">
                        {showAllDays ? (
                          bookedDays.length > 0 ? (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-800 rounded-lg">
                                <FiX /> Booked on:
                              </span>
                              <div className="flex flex-wrap gap-2 justify-center text-xs text-gray-700">
                                {bookedDays.map(dayName => (
                                  <span key={dayName} className="px-2 py-1 bg-gray-200 rounded">
                                    {dayName}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                              <FiCheck /> Free all week
                            </span>
                          )
                        ) : (
                          <span
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
                              isAvailable
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {isAvailable ? <FiCheck /> : <FiX />}{' '}
                            {isAvailable ? 'Available' : 'Booked'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default RoomAvailability;

