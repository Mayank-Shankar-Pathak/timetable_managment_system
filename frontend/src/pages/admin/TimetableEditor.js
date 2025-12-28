import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import { adminAPI, metaAPI } from '../../utils/api';
import { FiArrowLeft, FiEdit, FiTrash2, FiPlus, FiSave } from 'react-icons/fi';

const TimetableEditor = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sectionId = searchParams.get('sectionId');
  
  const [timetable, setTimetable] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [years, setYears] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    day: 'Monday',
    sectionId: sectionId || '',
    subjectId: '',
    facultyId: '',
    roomNo: '',
    timeSlotId: ''
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    loadInitialData();
    if (sectionId) {
      loadTimetable();
    }
  }, [sectionId]);

  const loadInitialData = async () => {
    try {
      const [deptsRes, slotsRes, roomsRes, facultyRes] = await Promise.all([
        metaAPI.getDepartments(),
        metaAPI.getTimeSlots(),
        adminAPI.getClassrooms(),
        adminAPI.getFaculty()
      ]);
      setDepartments(deptsRes.data.data || []);
      setTimeSlots(slotsRes.data.data || []);
      setClassrooms(roomsRes.data.data || []);
      setFaculty(facultyRes.data.data || []);
    } catch (err) {
      setError('Failed to load initial data');
    }
  };

  const loadTimetable = async () => {
    if (!formData.sectionId) return;
    try {
      setLoading(true);
      const res = await adminAPI.getTimetable({ sectionId: formData.sectionId });
      setTimetable(res.data.data || []);
    } catch (err) {
      setError('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleSectionChange = async (sectionId) => {
    setFormData({ ...formData, sectionId });
    if (sectionId) {
      // Load subjects for this section's semester
      const section = sections.find(s => s.id === parseInt(sectionId));
      if (section) {
        const res = await metaAPI.getSubjects(section.semesterId);
        setSubjects(res.data.data || []);
      }
      loadTimetable();
    }
  };

  const handleFilterChange = async (field, value) => {
    const newFilters = { ...filters, [field]: value };
    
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
  };

  const [filters, setFilters] = useState({
    departmentId: '',
    courseId: '',
    yearId: '',
    semesterId: '',
    sectionId: sectionId || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editing) {
        await adminAPI.updateTimetable(editing.id, formData);
        setSuccess('Timetable entry updated successfully!');
      } else {
        await adminAPI.createTimetable(formData);
        setSuccess('Timetable entry created successfully!');
      }
      setShowModal(false);
      setEditing(null);
      loadTimetable();
    } catch (err) {
      if (err.response?.data?.conflicts) {
        setError(err.response.data.conflicts.map(c => c.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Operation failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;

    try {
      await adminAPI.deleteTimetable(id);
      setSuccess('Entry deleted successfully!');
      loadTimetable();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (entry) => {
    setEditing(entry);
    setFormData({
      day: entry.day,
      sectionId: entry.sectionId,
      subjectId: entry.subjectId,
      facultyId: entry.facultyId,
      roomNo: entry.roomNo,
      timeSlotId: entry.timeSlotId
    });
    setShowModal(true);
  };

  // Group timetable by day
  const timetableByDay = days.reduce((acc, day) => {
    acc[day] = timetable.filter(t => t.day === day);
    return acc;
  }, {});

  return (
    <Layout title="Edit Timetable" showLogout={true}>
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

      {/* Section Selector */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Select Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                handleSectionChange(e.target.value);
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
        {filters.sectionId && (
          <button
            onClick={() => {
              setFormData({
                day: 'Monday',
                sectionId: filters.sectionId,
                subjectId: '',
                facultyId: '',
                roomNo: '',
                timeSlotId: ''
              });
              setEditing(null);
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2 mt-4"
          >
            <FiPlus /> Add Entry
          </button>
        )}
      </div>

      {/* Timetable Grid */}
      {filters.sectionId && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Timetable</h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="jklu-spinner mx-auto"></div>
            </div>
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
                  {timeSlots.filter(slot => !slot.isBreak).map(slot => (
                    <tr key={slot.id}>
                      <td className="border border-gray-300 p-3 bg-gray-50 font-mono text-sm">
                        {slot.startTime} - {slot.endTime}
                      </td>
                      {days.map(day => {
                        const entry = timetableByDay[day]?.find(e => e.timeSlotId === slot.id);
                        return (
                          <td key={day} className="border border-gray-300 p-2">
                            {entry ? (
                              <div className="bg-blue-50 rounded p-2">
                                <div className="font-semibold text-sm">{entry.subject?.name}</div>
                                <div className="text-xs text-gray-600">{entry.faculty?.name}</div>
                                <div className="text-xs text-gray-600">{entry.classroom?.roomNo}</div>
                                <div className="flex gap-1 mt-2">
                                  <button
                                    onClick={() => handleEdit(entry)}
                                    className="text-blue-600 hover:text-blue-800 text-xs p-1"
                                  >
                                    <FiEdit />
                                  </button>
                                  <button
                                    onClick={() => handleDelete(entry.id)}
                                    className="text-red-600 hover:text-red-800 text-xs p-1"
                                  >
                                    <FiTrash2 />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-gray-400 text-xs text-center">Empty</div>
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
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-6">
              {editing ? 'Edit Entry' : 'Add Entry'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Day</label>
                  <select
                    value={formData.day}
                    onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                    className="jklu-input"
                    required
                  >
                    {days.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot</label>
                  <select
                    value={formData.timeSlotId}
                    onChange={(e) => setFormData({ ...formData, timeSlotId: e.target.value })}
                    className="jklu-input"
                    required
                  >
                    <option value="">Select Time Slot</option>
                    {timeSlots.filter(slot => !slot.isBreak).map(slot => (
                      <option key={slot.id} value={slot.id}>
                        {slot.startTime} - {slot.endTime} (Slot {slot.slotNumber})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={formData.subjectId}
                  onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                  className="jklu-input"
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject.id} value={subject.id}>
                      {subject.code} - {subject.name} {subject.isLab ? '(Lab)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Faculty</label>
                  <select
                    value={formData.facultyId}
                    onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                    className="jklu-input"
                    required
                  >
                    <option value="">Select Faculty</option>
                    {faculty.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Classroom</label>
                  <select
                    value={formData.roomNo}
                    onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                    className="jklu-input"
                    required
                  >
                    <option value="">Select Classroom</option>
                    {classrooms.map(room => (
                      <option key={room.roomNo} value={room.roomNo}>
                        {room.roomNo} (Capacity: {room.capacity})
                      </option>
                    ))}
                  </select>
                </div>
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

export default TimetableEditor;

