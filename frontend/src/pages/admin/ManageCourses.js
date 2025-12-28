import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { adminAPI, metaAPI } from '../../utils/api';
import { FiPlus, FiEdit, FiTrash2, FiArrowLeft } from 'react-icons/fi';

const ManageCourses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    departmentId: '',
    duration: 4,
    maxSlotsPerDay: 6
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [deptsRes, coursesRes] = await Promise.all([
        metaAPI.getDepartments(),
        adminAPI.getCourses()
      ]);
      setDepartments(deptsRes.data.data || []);
      setCourses(coursesRes.data.data || []);
    } catch (err) {
      setError('Failed to load data');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editing) {
        await adminAPI.updateCourse(editing.id, formData);
        setSuccess('Course updated successfully!');
      } else {
        await adminAPI.createCourse(formData);
        setSuccess('Course created successfully!');
      }
      setShowModal(false);
      setFormData({ name: '', code: '', departmentId: '', duration: 4, maxSlotsPerDay: 6 });
      setEditing(null);
      loadInitialData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      await adminAPI.deleteCourse(id);
      setSuccess('Course deleted successfully!');
      loadInitialData();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (course) => {
    setEditing(course);
    setFormData({
      name: course.name,
      code: course.code,
      departmentId: course.departmentId,
      duration: course.duration || 4,
      maxSlotsPerDay: course.maxSlotsPerDay || 6
    });
    setShowModal(true);
  };

  return (
    <Layout title="Manage Courses" showLogout={true}>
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
          <h2 className="text-2xl font-bold text-gray-800">Courses</h2>
          <button
            onClick={() => {
              setEditing(null);
              setFormData({ name: '', code: '', departmentId: '', duration: 4, maxSlotsPerDay: 6 });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus /> Add Course
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left p-4 font-semibold text-gray-700">Code</th>
                <th className="text-left p-4 font-semibold text-gray-700">Name</th>
                <th className="text-left p-4 font-semibold text-gray-700">Department</th>
                <th className="text-left p-4 font-semibold text-gray-700">Duration</th>
                <th className="text-left p-4 font-semibold text-gray-700">Max Slots/Day</th>
                <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4 font-mono">{course.code}</td>
                  <td className="p-4">{course.name}</td>
                  <td className="p-4">{course.department?.name || '-'}</td>
                  <td className="p-4">{course.duration} years</td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-semibold">
                      {course.maxSlotsPerDay}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(course)}
                        className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition-colors"
                      >
                        <FiEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(course.id)}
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
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4">
            <h3 className="text-2xl font-bold mb-6">
              {editing ? 'Edit Course' : 'Add Course'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="jklu-input"
                    required
                    maxLength={20}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration (Years)</label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 4 })}
                    className="jklu-input"
                    min="1"
                    max="10"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="jklu-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                <select
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  className="jklu-input"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Slots Per Day
                  <span className="text-xs text-gray-500 ml-2">(BTech: 6, BBA/MBA: 5)</span>
                </label>
                <input
                  type="number"
                  value={formData.maxSlotsPerDay}
                  onChange={(e) => setFormData({ ...formData, maxSlotsPerDay: parseInt(e.target.value) || 6 })}
                  className="jklu-input"
                  min="1"
                  max="10"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maximum number of time slots per day for this course
                </p>
              </div>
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

export default ManageCourses;

