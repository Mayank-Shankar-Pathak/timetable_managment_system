import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { metaAPI, timetableAPI } from '../utils/api';
import { FiArrowLeft, FiCalendar } from 'react-icons/fi';

const SearchTimetable = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [years, setYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    departmentId: '',
    courseId: '',
    yearId: '',
    semId: '',
    sectionId: ''
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [deptsRes, slotsRes] = await Promise.all([
        metaAPI.getDepartments(),
        metaAPI.getTimeSlots()
      ]);
      setDepartments(deptsRes.data.data);
      setTimeSlots(slotsRes.data.data);
    } catch (err) {
      setError('Failed to load initial data');
    }
  };

  const handleFilterChange = async (field, value) => {
    setFilters({ ...filters, [field]: value });
    setTimetable(null);

    // Reset dependent filters
    if (field === 'departmentId') {
      setFilters({ departmentId: value, courseId: '', yearId: '', semId: '', sectionId: '' });
      setCourses([]);
      setYears([]);
      setSemesters([]);
      setSections([]);
      if (value) {
        const res = await metaAPI.getCourses(value);
        setCourses(res.data.data);
      }
    } else if (field === 'courseId') {
      setFilters({ ...filters, courseId: value, yearId: '', semId: '', sectionId: '' });
      setYears([]);
      setSemesters([]);
      setSections([]);
      if (value) {
        const res = await metaAPI.getYears(value);
        setYears(res.data.data);
      }
    } else if (field === 'yearId') {
      setFilters({ ...filters, yearId: value, semId: '', sectionId: '' });
      setSemesters([]);
      setSections([]);
      if (value) {
        const res = await metaAPI.getSemesters(value);
        setSemesters(res.data.data);
      }
    } else if (field === 'semId') {
      setFilters({ ...filters, semId: value, sectionId: '' });
      setSections([]);
      if (value) {
        const res = await metaAPI.getSections(value);
        setSections(res.data.data);
      }
    }
  };

  const handleSearch = async () => {
    if (!filters.sectionId && !filters.semId && !filters.yearId && !filters.courseId) {
      setError('Please select at least one filter');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.courseId) params.courseId = filters.courseId;
      if (filters.yearId) params.yearId = filters.yearId;
      if (filters.semId) params.semId = filters.semId;
      if (filters.sectionId) params.sectionId = filters.sectionId;

      const res = await timetableAPI.getTimetable(params);
      setTimetable(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Search Timetable" showLogout={true}>
      <button
        onClick={() => navigate('/portal/dashboard')}
        className="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
      >
        <FiArrowLeft /> Back to Dashboard
      </button>

      <div className="bg-gray-50 rounded-xl p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <FiCalendar /> Select Filters
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <select
              value={filters.departmentId}
              onChange={(e) => handleFilterChange('departmentId', e.target.value)}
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
              value={filters.courseId}
              onChange={(e) => handleFilterChange('courseId', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={!filters.departmentId}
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
              value={filters.yearId}
              onChange={(e) => handleFilterChange('yearId', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={!filters.courseId}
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
              value={filters.semId}
              onChange={(e) => handleFilterChange('semId', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={!filters.yearId}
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
              value={filters.sectionId}
              onChange={(e) => setFilters({ ...filters, sectionId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={!filters.semId}
            >
              <option value="">Select Section</option>
              {sections.map(section => (
                <option key={section.id} value={section.id}>{section.name}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleSearch}
          disabled={loading}
          className="w-full md:w-auto px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Search Timetable'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {timetable && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white rounded-xl shadow-lg">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <th className="p-4 text-left">Time Slot</th>
                {days.map(day => (
                  <th key={day} className="p-4 text-center">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map(slot => (
                <tr key={slot.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">
                    {slot.startTime.substring(0, 5)} - {slot.endTime.substring(0, 5)}
                  </td>
                  {days.map(day => {
                    const entry = timetable[day]?.[slot.slotNumber];
                    return (
                      <td key={day} className="p-4 text-center">
                        {entry ? (
                          <div className="bg-blue-100 rounded-lg p-2">
                            <div className="font-semibold text-blue-900">{entry.subject}</div>
                            <div className="text-sm text-blue-700">{entry.faculty}</div>
                            <div className="text-xs text-blue-600">{entry.room}</div>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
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
    </Layout>
  );
};

export default SearchTimetable;

