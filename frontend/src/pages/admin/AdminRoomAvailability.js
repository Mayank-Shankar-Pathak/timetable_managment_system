import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { adminAPI } from '../../utils/api';
import { FiArrowLeft, FiSearch, FiCheck, FiX, FiClock } from 'react-icons/fi';

const AdminRoomAvailability = () => {
  const navigate = useNavigate();
  const [roomNo, setRoomNo] = useState('');
  const [day, setDay] = useState('');
  const [timeSlotId, setTimeSlotId] = useState('');
  const [availability, setAvailability] = useState(null);
  const [classrooms, setClassrooms] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [roomsRes, slotsRes] = await Promise.all([
        adminAPI.getClassrooms(),
        adminAPI.getTimeSlots()
      ]);
      setClassrooms(roomsRes.data.data || []);
      setTimeSlots(slotsRes.data.data || []);
    } catch (err) {
      setError('Failed to load initial data');
    }
  };

  const handleCheck = async () => {
    if (!roomNo) {
      setError('Please select a room');
      return;
    }

    setLoading(true);
    setError('');
    setAvailability(null);

    try {
      const res = await adminAPI.getRoomAvailability(roomNo, day, timeSlotId);
      setAvailability(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check availability');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Room Availability Checker" showLogout={true}>
      <button
        onClick={() => navigate('/admin/dashboard')}
        className="mb-6 flex items-center gap-2 text-orange-600 hover:text-orange-800 transition-colors"
      >
        <FiArrowLeft /> Back to Dashboard
      </button>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FiSearch /> Check Room Availability
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Room</label>
            <select
              value={roomNo}
              onChange={(e) => setRoomNo(e.target.value)}
              className="jklu-input"
              required
            >
              <option value="">Select Room</option>
              {classrooms.map(room => (
                <option key={room.roomNo} value={room.roomNo}>
                  {room.roomNo} - {room.building} (Capacity: {room.capacity})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Day (Optional)</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="jklu-input"
            >
              <option value="">All Days</option>
              {days.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot (Optional)</label>
            <select
              value={timeSlotId}
              onChange={(e) => setTimeSlotId(e.target.value)}
              className="jklu-input"
            >
              <option value="">All Time Slots</option>
              {timeSlots.filter(slot => !slot.isBreak).map(slot => (
                <option key={slot.id} value={slot.id}>
                  {slot.startTime} - {slot.endTime}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handleCheck}
          disabled={loading || !roomNo}
          className="btn-primary flex items-center gap-2 w-full md:w-auto"
        >
          {loading ? (
            <>
              <div className="jklu-spinner w-5 h-5"></div>
              Checking...
            </>
          ) : (
            <>
              <FiSearch /> Check Availability
            </>
          )}
        </button>
      </div>

      {availability && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-2xl font-bold mb-4">Room {availability.roomNo}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Capacity</p>
              <p className="text-2xl font-bold text-blue-600">{availability.capacity}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Available Slots</p>
              <p className="text-2xl font-bold text-green-600">{availability.availableSlots || 0}</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Occupied Slots</p>
              <p className="text-2xl font-bold text-red-600">{availability.occupiedSlots || 0}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Utilization</p>
              <p className="text-2xl font-bold text-purple-600">
                {availability.utilization || 0}%
              </p>
            </div>
          </div>

          {availability.schedule && (
            <div>
              <h4 className="text-lg font-semibold mb-4">Schedule</h4>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 p-3 text-left">Day</th>
                      <th className="border border-gray-300 p-3 text-left">Time Slot</th>
                      <th className="border border-gray-300 p-3 text-left">Status</th>
                      <th className="border border-gray-300 p-3 text-left">Subject</th>
                      <th className="border border-gray-300 p-3 text-left">Section</th>
                    </tr>
                  </thead>
                  <tbody>
                    {availability.schedule.map((entry, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="border border-gray-300 p-3">{entry.day}</td>
                        <td className="border border-gray-300 p-3 font-mono text-sm">
                          {entry.startTime} - {entry.endTime}
                        </td>
                        <td className="border border-gray-300 p-3">
                          {entry.occupied ? (
                            <span className="flex items-center gap-2 text-red-600">
                              <FiX /> Occupied
                            </span>
                          ) : (
                            <span className="flex items-center gap-2 text-green-600">
                              <FiCheck /> Available
                            </span>
                          )}
                        </td>
                        <td className="border border-gray-300 p-3">
                          {entry.subject || '-'}
                        </td>
                        <td className="border border-gray-300 p-3">
                          {entry.section || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default AdminRoomAvailability;

