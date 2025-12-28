import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { adminAPI } from '../../utils/api';
import { FiPlus, FiEdit, FiTrash2, FiArrowLeft } from 'react-icons/fi';

const ManageTimeSlots = () => {
  const navigate = useNavigate();
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    startTime: '',
    endTime: '',
    slotNumber: '',
    isBreak: false
  });

  useEffect(() => {
    loadTimeSlots();
  }, []);

  const loadTimeSlots = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getTimeSlots();
      setTimeSlots(res.data.data || []);
    } catch (err) {
      setError('Failed to load time slots');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editing) {
        await adminAPI.updateTimeSlot(editing.id, formData);
        setSuccess('Time slot updated successfully!');
      } else {
        await adminAPI.createTimeSlot(formData);
        setSuccess('Time slot created successfully!');
      }
      setShowModal(false);
      setFormData({ startTime: '', endTime: '', slotNumber: '', isBreak: false });
      setEditing(null);
      loadTimeSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this time slot?')) return;

    try {
      await adminAPI.deleteTimeSlot(id);
      setSuccess('Time slot deleted successfully!');
      loadTimeSlots();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (slot) => {
    setEditing(slot);
    setFormData({
      startTime: slot.startTime,
      endTime: slot.endTime,
      slotNumber: slot.slotNumber,
      isBreak: slot.isBreak || false
    });
    setShowModal(true);
  };

  return (
    <Layout title="Manage Time Slots" showLogout={true}>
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

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Time Slots</h2>
          <button
            onClick={() => {
              setEditing(null);
              setFormData({ startTime: '', endTime: '', slotNumber: '', isBreak: false });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus /> Add Time Slot
          </button>
        </div>

        {loading && !timeSlots.length ? (
          <div className="text-center py-8">
            <div className="jklu-spinner mx-auto"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-4 font-semibold text-gray-700">Slot #</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Start Time</th>
                  <th className="text-left p-4 font-semibold text-gray-700">End Time</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Type</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {timeSlots.sort((a, b) => a.slotNumber - b.slotNumber).map((slot) => (
                  <tr key={slot.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-semibold">{slot.slotNumber}</td>
                    <td className="p-4 font-mono">{slot.startTime}</td>
                    <td className="p-4 font-mono">{slot.endTime}</td>
                    <td className="p-4">
                      {slot.isBreak ? (
                        <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-sm font-semibold">
                          Break
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-semibold">
                          Class
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(slot)}
                          className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition-colors"
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(slot.id)}
                          className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition-colors"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4">
            <h3 className="text-2xl font-bold mb-6">
              {editing ? 'Edit Time Slot' : 'Add Time Slot'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Slot Number</label>
                  <input
                    type="number"
                    value={formData.slotNumber}
                    onChange={(e) => setFormData({ ...formData, slotNumber: parseInt(e.target.value) || '' })}
                    className="jklu-input"
                    required
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="jklu-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="jklu-input"
                    required
                  />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isBreak}
                    onChange={(e) => setFormData({ ...formData, isBreak: e.target.checked })}
                    className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="font-medium">Mark as Break Slot</span>
                </label>
              </div>
              {formData.isBreak && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-sm text-orange-800">
                  Break slots will not be used for class assignments during timetable generation.
                </div>
              )}
              <div className="flex gap-4 pt-4">
                <button type="submit" className="btn-primary flex-1" disabled={loading}>
                  {loading ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditing(null);
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ManageTimeSlots;

