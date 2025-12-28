import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { adminAPI, metaAPI } from '../../utils/api';
import { FiArrowLeft, FiRefreshCw, FiCheck, FiX } from 'react-icons/fi';

const TimetableGenerator = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [years, setYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({
    departmentId: '',
    courseId: '',
    yearId: '',
    semesterId: '',
    sectionId: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const res = await metaAPI.getDepartments();
      setDepartments(res.data.data || []);
    } catch (err) {
      setError('Failed to load departments');
    }
  };

  const handleFilterChange = async (field, value) => {
    const newFilters = { ...filters, [field]: value };
    
    // Reset dependent filters
    if (field === 'departmentId') {
      newFilters.courseId = '';
      newFilters.yearId = '';
      newFilters.semesterId = '';
      newFilters.sectionId = '';
      setCourses([]);
      setYears([]);
      setSemesters([]);
      setSections([]);
      if (value) {
        const res = await metaAPI.getCourses(value);
        setCourses(res.data.data || []);
      }
    } else if (field === 'courseId') {
      newFilters.yearId = '';
      newFilters.semesterId = '';
      newFilters.sectionId = '';
      setYears([]);
      setSemesters([]);
      setSections([]);
      if (value) {
        const res = await metaAPI.getYears(value);
        setYears(res.data.data || []);
      }
    } else if (field === 'yearId') {
      newFilters.semesterId = '';
      newFilters.sectionId = '';
      setSemesters([]);
      setSections([]);
      if (value) {
        const res = await metaAPI.getSemesters(value);
        setSemesters(res.data.data || []);
      }
    } else if (field === 'semesterId') {
      newFilters.sectionId = '';
      setSections([]);
      if (value) {
        const res = await metaAPI.getSections(value);
        setSections(res.data.data || []);
      }
    }
    
    setFilters(newFilters);
    setSelectedSection(null);
  };

  const handleGenerate = async () => {
    if (!filters.sectionId) {
      setError('Please select a section');
      return;
    }

    setGenerating(true);
    setError('');
    setSuccess('');

    try {
      const res = await adminAPI.generateTimetable(filters.sectionId);
      if (res.data.success) {
        setSuccess(`Successfully generated ${res.data.data?.length || 0} timetable entries!`);
        setSelectedSection(filters.sectionId);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate timetable');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Layout title="Generate Timetable" showLogout={true}>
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

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Auto-Generate Timetable</h2>
        <p className="text-gray-600 mb-6">
          The system will intelligently generate a timetable for the selected section, ensuring:
        </p>
        <ul className="list-disc list-inside text-gray-600 mb-6 space-y-2">
          <li>Lab subjects occupy 2 consecutive time slots</li>
          <li>No classes during break slots</li>
          <li>No faculty, room, or section conflicts</li>
          <li>Respects course daily maximum slot limits (BTech: 6, BBA/MBA: 5)</li>
          <li>Even distribution throughout the week</li>
        </ul>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <select
              value={filters.departmentId}
              onChange={(e) => handleFilterChange('departmentId', e.target.value)}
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
              value={filters.courseId}
              onChange={(e) => handleFilterChange('courseId', e.target.value)}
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
              value={filters.yearId}
              onChange={(e) => handleFilterChange('yearId', e.target.value)}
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
              value={filters.semesterId}
              onChange={(e) => handleFilterChange('semesterId', e.target.value)}
              className="jklu-input"
              disabled={!semesters.length}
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
              onChange={(e) => {
                setFilters({ ...filters, sectionId: e.target.value });
                setSelectedSection(e.target.value);
              }}
              className="jklu-input"
              disabled={!sections.length}
            >
              <option value="">Select Section</option>
              {sections.map(section => (
                <option key={section.id} value={section.id}>{section.name}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!filters.sectionId || generating}
          className="btn-primary flex items-center gap-2 w-full md:w-auto"
        >
          {generating ? (
            <>
              <div className="jklu-spinner w-5 h-5"></div>
              Generating...
            </>
          ) : (
            <>
              <FiRefreshCw /> Generate Timetable
            </>
          )}
        </button>
      </div>

      {selectedSection && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-800">Generated Timetable</h3>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/admin/timetable/editor?sectionId=${selectedSection}`)}
                className="btn-secondary text-sm"
              >
                Edit Timetable
              </button>
              <button
                onClick={() => navigate(`/admin/timetable/download?sectionId=${selectedSection}`)}
                className="btn-primary text-sm"
              >
                Download PDF
              </button>
            </div>
          </div>
          <p className="text-gray-600 mb-4">
            Timetable has been generated. You can now edit it or download as PDF.
          </p>
        </div>
      )}
    </Layout>
  );
};

export default TimetableGenerator;

