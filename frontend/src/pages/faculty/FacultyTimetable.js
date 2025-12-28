import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { facultyAPI } from '../../utils/api';
import { FiArrowLeft, FiDownload, FiCalendar } from 'react-icons/fi';

const FacultyTimetable = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    if (user.profile?.id) {
      loadTimetable();
    }
  }, [user]);

  const loadTimetable = async () => {
    if (!user.profile?.id) {
      setError('Faculty profile not found');
      return;
    }

    try {
      setLoading(true);
      const res = await facultyAPI.getTimetable(user.profile.id);
      setTimetable(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    // TODO: Implement PDF download
    alert('PDF download will be implemented');
  };

  // Group timetable by day
  const timetableByDay = days.reduce((acc, day) => {
    acc[day] = timetable.filter(t => t.day === day);
    return acc;
  }, {});

  // Get unique time slots
  const timeSlots = [...new Set(timetable.map(t => ({
    id: t.timeSlotId,
    startTime: t.timeSlot?.startTime,
    endTime: t.timeSlot?.endTime,
    slotNumber: t.timeSlot?.slotNumber
  })))].sort((a, b) => (a.slotNumber || 0) - (b.slotNumber || 0));

  return (
    <Layout title="My Timetable" showLogout={true}>
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate('/faculty/dashboard')}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-800 transition-colors"
        >
          <FiArrowLeft /> Back to Dashboard
        </button>
        <button
          onClick={handleDownloadPDF}
          className="btn-primary flex items-center gap-2"
        >
          <FiDownload /> Download PDF
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FiCalendar /> My Teaching Schedule
        </h2>

        {loading ? (
          <div className="text-center py-8">
            <div className="jklu-spinner mx-auto"></div>
          </div>
        ) : timetable.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No timetable entries found. Contact administrator to assign classes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-gray-300 p-3 bg-gray-50 font-semibold">Time Slot</th>
                  {days.map(day => (
                    <th key={day} className="border border-gray-300 p-3 bg-gray-50 font-semibold min-w-[200px]">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map(slot => (
                  <tr key={slot.id}>
                    <td className="border border-gray-300 p-3 bg-gray-50 font-mono text-sm">
                      {slot.startTime} - {slot.endTime}
                    </td>
                    {days.map(day => {
                      const entry = timetableByDay[day]?.find(e => e.timeSlotId === slot.id);
                      return (
                        <td key={day} className="border border-gray-300 p-2">
                          {entry ? (
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded p-3">
                              <div className="font-semibold text-sm text-blue-900 mb-1">
                                {entry.subject?.name}
                              </div>
                              <div className="text-xs text-blue-700 mb-1">
                                {entry.subject?.code}
                              </div>
                              <div className="text-xs text-blue-600">
                                {entry.section?.name} | {entry.classroom?.roomNo}
                              </div>
                            </div>
                          ) : (
                            <div className="text-gray-300 text-xs text-center">-</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FacultyTimetable;

