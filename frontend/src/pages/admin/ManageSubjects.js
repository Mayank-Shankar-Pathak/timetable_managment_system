import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { adminAPI, metaAPI } from '../../utils/api';
import { FiPlus, FiEdit, FiTrash2, FiArrowLeft } from 'react-icons/fi';

const ManageSubjects = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [years, setYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    semesterId: '',
    credits: 3,
    isLab: false,
    durationSlots: 1,
    facultyId: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [deptsRes, facultyRes] = await Promise.all([
        metaAPI.getDepartments(),
        adminAPI.getFaculty()
      ]);
      setDepartments(deptsRes.data.data || []);
      setFaculty(facultyRes.data.data || []);
    } catch (err) {
      setError('Failed to load initial data');
    }
  };

  const loadSubjects = async (semesterId) => {
    if (!semesterId) return;
    try {
      setLoading(true);
      const res = await adminAPI.getSubjects(semesterId);
      setSubjects(res.data.data || []);
    } catch (err) {
      setError('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleDepartmentChange = async (deptId) => {
    setFormData({ ...formData, semesterId: '', credits: 3, isLab: false, durationSlots: 1 });
    setCourses([]);
    setYears([]);
    setSemesters([]);
    if (deptId) {
      const res = await metaAPI.getCourses(deptId);
      setCourses(res.data.data || []);
    }
  };

  const handleCourseChange = async (courseId) => {
    setFormData({ ...formData, semesterId: '', credits: 3, isLab: false, durationSlots: 1 });
    setYears([]);
    setSemesters([]);
    if (courseId) {
      const res = await metaAPI.getYears(courseId);
      setYears(res.data.data || []);
    }
  };

  const handleYearChange = async (yearId) => {
    setFormData({ ...formData, semesterId: '', credits: 3, isLab: false, durationSlots: 1 });
    setSemesters([]);
    if (yearId) {
      const res = await metaAPI.getSemesters(yearId);
      setSemesters(res.data.data || []);
    }
  };

  const handleSemesterChange = (semId) => {
    setFormData({ ...formData, semesterId: semId });
    if (semId) {
      loadSubjects(semId);
    }
  };

  const handleIsLabChange = (isLab) => {
    setFormData({
      ...formData,
      isLab,
      durationSlots: isLab ? 2 : 1
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editing) {
        await adminAPI.updateSubject(editing.id, formData);
        setSuccess('Subject updated successfully!');
      } else {
        await adminAPI.createSubject(formData);
        setSuccess('Subject created successfully!');
      }
      setShowModal(false);
      setFormData({
        name: '',
        code: '',
        semesterId: '',
        credits: 3,
        isLab: false,
        durationSlots: 1,
        facultyId: ''
      });
      setEditing(null);
      if (formData.semesterId) {
        loadSubjects(formData.semesterId);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;

    try {
      await adminAPI.deleteSubject(id);
      setSuccess('Subject deleted successfully!');
      if (formData.semesterId) {
        loadSubjects(formData.semesterId);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (subject) => {
    setEditing(subject);
    setFormData({
      name: subject.name,
      code: subject.code,
      semesterId: subject.semesterId,
      credits: subject.credits || 3,
      isLab: subject.isLab || false,
      durationSlots: subject.durationSlots || 1,
      facultyId: subject.facultyId || ''
    });
    setShowModal(true);
  };

  return (
    <Layout title="Manage Subjects" showLogout={true}>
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

      {/* Filter Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Filter by Semester</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <select
              onChange={(e) => handleDepartmentChange(e.target.value)}
              className="jklu-input"
            >
              <option value="">Select Department</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
            <select
              onChange={(e) => handleCourseChange(e.target.value)}
              className="jklu-input"
              disabled={!courses.length}
            >
              <option value="">Select Course</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>{course.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
            <select
              onChange={(e) => handleYearChange(e.target.value)}
              className="jklu-input"
              disabled={!years.length}
            >
              <option value="">Select Year</option>
              {years.map(year => (
                <option key={year.id} value={year.id}>{year.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Semester</label>
            <select
              value={formData.semesterId}
              onChange={(e) => handleSemesterChange(e.target.value)}
              className="jklu-input"
              disabled={!semesters.length}
            >
              <option value="">Select Semester</option>
              {semesters.map(sem => (
                <option key={sem.id} value={sem.id}>{sem.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Subjects List */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Subjects</h2>
          <button
            onClick={() => {
              setEditing(null);
              setFormData({
                name: '',
                code: '',
                semesterId: formData.semesterId || '',
                credits: 3,
                isLab: false,
                durationSlots: 1,
                facultyId: ''
              });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
            disabled={!formData.semesterId}
          >
            <FiPlus /> Add Subject
          </button>
        </div>

        {loading && !subjects.length ? (
          <div className="text-center py-8">
            <div className="jklu-spinner mx-auto"></div>
          </div>
        ) : subjects.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            {formData.semesterId ? 'No subjects found. Add one to get started.' : 'Please select a semester to view subjects.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-4 font-semibold text-gray-700">Code</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Type</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Duration</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Credits</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Faculty</th>
                  <th className="text-left p-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-mono">{subject.code}</td>
                    <td className="p-4">{subject.name}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        subject.isLab 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {subject.isLab ? 'Lab' : 'Theory'}
                      </span>
                    </td>
                    <td className="p-4">{subject.durationSlots} slot{subject.durationSlots > 1 ? 's' : ''}</td>
                    <td className="p-4">{subject.credits}</td>
                    <td className="p-4">{subject.faculty?.name || 'Not assigned'}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(subject)}
                          className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition-colors"
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(subject.id)}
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
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-6">
              {editing ? 'Edit Subject' : 'Add Subject'}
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Credits</label>
                  <input
                    type="number"
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) || 3 })}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Semester</label>
                <select
                  value={formData.semesterId}
                  onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
                  className="jklu-input"
                  required
                >
                  <option value="">Select Semester</option>
                  {semesters.map(sem => (
                    <option key={sem.id} value={sem.id}>{sem.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Faculty</label>
                <select
                  value={formData.facultyId}
                  onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                  className="jklu-input"
                >
                  <option value="">Not assigned</option>
                  {faculty.map(f => (
                    <option key={f.id} value={f.id}>{f.name} ({f.email})</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isLab}
                    onChange={(e) => handleIsLabChange(e.target.checked)}
                    className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <span className="font-medium">Lab Subject</span>
                </label>
                {formData.isLab && (
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-600">Duration:</label>
                    <input
                      type="number"
                      value={formData.durationSlots}
                      onChange={(e) => setFormData({ ...formData, durationSlots: parseInt(e.target.value) || 2 })}
                      className="w-20 jklu-input"
                      min="2"
                      max="4"
                    />
                    <span className="text-sm text-gray-600">slots</span>
                  </div>
                )}
              </div>
              {formData.isLab && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                  Lab subjects require {formData.durationSlots} consecutive time slots.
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

export default ManageSubjects;

