import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { metaAPI, adminAPI } from '../utils/api';
import { FiCalendar, FiSave } from 'react-icons/fi';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('timetable');
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [years, setYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Timetable form state
  const [timetableForm, setTimetableForm] = useState({
    day: 'Monday',
    sectionId: '',
    subjectId: '',
    facultyId: '',
    roomNo: '',
    timeSlotId: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token) {
      navigate('/admin');
      return;
    }
    
    // Verify user is admin (if user object has role, check it)
    if (user.role && user.role !== 'admin') {
      // User is not admin, redirect to appropriate portal
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/portal');
      return;
    }
    
    loadAllData();
  }, [navigate]);

  const loadAllData = async () => {
    try {
      const [deptsRes, slotsRes] = await Promise.all([
        metaAPI.getDepartments(),
        metaAPI.getTimeSlots()
      ]);
      setDepartments(deptsRes.data.data);
      setTimeSlots(slotsRes.data.data);
    } catch (err) {
      setError('Failed to load data');
    }
  };

  const loadDependentData = async (type, parentId) => {
    try {
      let res;
      switch (type) {
        case 'courses':
          res = await metaAPI.getCourses(parentId);
          setCourses(res.data.data);
          break;
        case 'years':
          res = await metaAPI.getYears(parentId);
          setYears(res.data.data);
          break;
        case 'semesters':
          res = await metaAPI.getSemesters(parentId);
          setSemesters(res.data.data);
          break;
        case 'sections':
          res = await metaAPI.getSections(parentId);
          setSections(res.data.data);
          break;
        case 'subjects':
          res = await metaAPI.getSubjects(parentId);
          setSubjects(res.data.data);
          break;
        default:
          break;
      }
    } catch (err) {
      console.error(`Failed to load ${type}:`, err);
    }
  };

  const handleTimetableSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await adminAPI.createTimetable(timetableForm);
      if (res.data.success) {
        setSuccess('Timetable entry created successfully!');
        setTimetableForm({
          day: 'Monday',
          sectionId: '',
          subjectId: '',
          facultyId: '',
          roomNo: '',
          timeSlotId: ''
        });
      }
    } catch (err) {
      if (err.response?.data?.conflicts) {
        setError(err.response.data.conflicts.map(c => c.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Failed to create timetable entry');
      }
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'timetable', label: 'Create Timetable', icon: <FiCalendar /> }
  ];

  return (
    <Layout title="Admin Dashboard" showLogout={true} logoutRedirect="/admin">
      <div className="mb-6">
        <div className="flex gap-2 border-b">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-semibold flex items-center gap-2 transition-all ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      {activeTab === 'timetable' && (
        <div className="bg-gray-50 rounded-xl p-6">
          <h2 className="text-2xl font-bold mb-6">Create Timetable Entry</h2>
          <form onSubmit={handleTimetableSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Day</label>
                <select
                  value={timetableForm.day}
                  onChange={(e) => setTimetableForm({ ...timetableForm, day: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                <select
                  onChange={(e) => {
                    loadDependentData('courses', e.target.value);
                    setTimetableForm({ ...timetableForm, sectionId: '', subjectId: '' });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                  onChange={(e) => {
                    loadDependentData('years', e.target.value);
                    setTimetableForm({ ...timetableForm, sectionId: '', subjectId: '' });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={courses.length === 0}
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
                  onChange={(e) => {
                    loadDependentData('semesters', e.target.value);
                    setTimetableForm({ ...timetableForm, sectionId: '', subjectId: '' });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={years.length === 0}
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
                  onChange={(e) => {
                    loadDependentData('sections', e.target.value);
                    loadDependentData('subjects', e.target.value);
                    setTimetableForm({ ...timetableForm, sectionId: '', subjectId: '' });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={semesters.length === 0}
                >
                  <option value="">Select Semester</option>
                  {semesters.map(sem => (
                    <option key={sem.id} value={sem.id}>{sem.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
                <select
                  value={timetableForm.sectionId}
                  onChange={(e) => setTimetableForm({ ...timetableForm, sectionId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={sections.length === 0}
                  required
                >
                  <option value="">Select Section</option>
                  {sections.map(section => (
                    <option key={section.id} value={section.id}>{section.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={timetableForm.subjectId}
                  onChange={(e) => setTimetableForm({ ...timetableForm, subjectId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={subjects.length === 0}
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.id}>{subject.name} ({subject.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot</label>
                <select
                  value={timetableForm.timeSlotId}
                  onChange={(e) => setTimetableForm({ ...timetableForm, timeSlotId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Time Slot</option>
                  {timeSlots.map(slot => (
                    <option key={slot.id} value={slot.id}>
                      {slot.startTime.substring(0, 5)} - {slot.endTime.substring(0, 5)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Room Number</label>
                <input
                  type="text"
                  value={timetableForm.roomNo}
                  onChange={(e) => setTimetableForm({ ...timetableForm, roomNo: e.target.value })}
                  placeholder="e.g., CS101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Faculty ID</label>
                <input
                  type="number"
                  value={timetableForm.facultyId}
                  onChange={(e) => setTimetableForm({ ...timetableForm, facultyId: e.target.value })}
                  placeholder="Enter Faculty ID"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <FiSave /> {loading ? 'Creating...' : 'Create Timetable Entry'}
            </button>
          </form>
        </div>
      )}
    </Layout>
  );
};

export default AdminDashboard;

