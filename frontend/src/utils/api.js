import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const currentPath = window.location.pathname;
      
      // Clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect based on current route or user role
      if (currentPath.startsWith('/admin')) {
        window.location.href = '/admin';
      } else if (currentPath.startsWith('/portal')) {
        window.location.href = '/portal';
      } else if (user.role === 'admin') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/portal';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  adminLogin: (email, password) =>
    api.post('/auth/Admin/login', { email, password }),
  userLogin: (email, password) =>
    api.post('/auth/user/login', { email, password }),
  userRegister: (payload) =>
    api.post('/auth/user/register', payload)
};

// Meta API (public endpoints)
export const metaAPI = {
  getDepartments: () => api.get('/meta/departments'),
  getCourses: (departmentId) => api.get(`/meta/courses?departmentId=${departmentId}`),
  getYears: (courseId) => api.get(`/meta/years?courseId=${courseId}`),
  getSemesters: (yearId) => api.get(`/meta/semesters?yearId=${yearId}`),
  getSections: (semId) => api.get(`/meta/sections?semId=${semId}`),
  getSubjects: (semId) => api.get(`/meta/subjects?semId=${semId}`),
  getTimeSlots: () => api.get('/meta/timeslots')
};

// Admin API - Full CRUD operations
export const adminAPI = {
  // Departments
  getDepartments: () => api.get('/admin/departments'),
  createDepartment: (data) => api.post('/admin/departments', data),
  updateDepartment: (id, data) => api.put(`/admin/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/admin/departments/${id}`),

  // Courses
  getCourses: () => api.get('/admin/courses'),
  createCourse: (data) => api.post('/admin/courses', data),
  updateCourse: (id, data) => api.put(`/admin/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),

  // Years
  getYears: (courseId) => api.get(`/admin/years${courseId ? `?courseId=${courseId}` : ''}`),
  createYear: (data) => api.post('/admin/years', data),
  updateYear: (id, data) => api.put(`/admin/years/${id}`, data),
  deleteYear: (id) => api.delete(`/admin/years/${id}`),

  // Semesters
  getSemesters: (yearId) => api.get(`/admin/semesters${yearId ? `?yearId=${yearId}` : ''}`),
  createSemester: (data) => api.post('/admin/semesters', data),
  updateSemester: (id, data) => api.put(`/admin/semesters/${id}`, data),
  deleteSemester: (id) => api.delete(`/admin/semesters/${id}`),

  // Sections
  getSections: (semesterId) => api.get(`/admin/sections${semesterId ? `?semesterId=${semesterId}` : ''}`),
  createSection: (data) => api.post('/admin/sections', data),
  updateSection: (id, data) => api.put(`/admin/sections/${id}`, data),
  deleteSection: (id) => api.delete(`/admin/sections/${id}`),

  // Subjects
  getSubjects: (semesterId) => api.get(`/admin/subjects${semesterId ? `?semesterId=${semesterId}` : ''}`),
  createSubject: (data) => api.post('/admin/subjects', data),
  updateSubject: (id, data) => api.put(`/admin/subjects/${id}`, data),
  deleteSubject: (id) => api.delete(`/admin/subjects/${id}`),

  // Faculty
  getFaculty: (departmentId) => api.get(`/admin/faculty${departmentId ? `?departmentId=${departmentId}` : ''}`),
  createFaculty: (data) => api.post('/admin/faculty', data),
  updateFaculty: (id, data) => api.put(`/admin/faculty/${id}`, data),
  deleteFaculty: (id) => api.delete(`/admin/faculty/${id}`),

  // Students
  getStudents: (sectionId) => api.get(`/admin/students${sectionId ? `?sectionId=${sectionId}` : ''}`),
  createStudent: (data) => api.post('/admin/students', data),
  updateStudent: (id, data) => api.put(`/admin/students/${id}`, data),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),

  // Classrooms
  getClassrooms: () => api.get('/admin/classrooms'),
  createClassroom: (data) => api.post('/admin/classrooms', data),
  updateClassroom: (roomNo, data) => api.put(`/admin/classrooms/${roomNo}`, data),
  deleteClassroom: (roomNo) => api.delete(`/admin/classrooms/${roomNo}`),

  // Time Slots
  getTimeSlots: () => api.get('/admin/timeslots'),
  createTimeSlot: (data) => api.post('/admin/timeslots', data),
  updateTimeSlot: (id, data) => api.put(`/admin/timeslots/${id}`, data),
  deleteTimeSlot: (id) => api.delete(`/admin/timeslots/${id}`),

  // Timetable
  getTimetable: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/admin/timetable?${queryString}`);
  },
  createTimetable: (data) => api.post('/admin/timetable', data),
  updateTimetable: (id, data) => api.put(`/admin/timetable/${id}`, data),
  deleteTimetable: (id) => api.delete(`/admin/timetable/${id}`),
  generateTimetable: (sectionId) => api.post('/admin/timetable/generate', { sectionId }),
  getTimetableSummary: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/admin/timetable/summary?${queryString}`);
  },
  
  // Room Availability (Admin)
  getRoomAvailability: (roomNo, day, timeSlotId) => {
    let url = `/room/${roomNo}/availability`;
    const params = new URLSearchParams();
    if (day) params.append('day', day);
    if (timeSlotId) params.append('timeSlotId', timeSlotId);
    if (params.toString()) url += `?${params.toString()}`;
    return api.get(url);
  }
};

// Timetable API (public)
export const timetableAPI = {
  getTimetable: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`/timetable?${queryString}`);
  }
};

// Room API
export const roomAPI = {
  getAvailability: (roomNo, day) => api.get(`/room/${roomNo}/availability?day=${day || ''}`)
};

// Faculty API
export const facultyAPI = {
  getTimetable: (facultyId) => api.get(`/faculty/${facultyId}/timetable`),
  getMyTimetable: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const facultyId = user.profile?.id;
    if (!facultyId) throw new Error('Faculty ID not found');
    return api.get(`/faculty/${facultyId}/timetable`);
  }
};

export default api;
