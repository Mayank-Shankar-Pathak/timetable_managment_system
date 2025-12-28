const express = require('express');
const { body, validationResult } = require('express-validator');
const { verifyAdmin } = require('../middleware/auth');
const {
  Timetable, Section, Subject, Faculty, Classroom, TimeSlot,
  Department, Course, Year, Semester, Student, User
} = require('../models');
const { Op } = require('sequelize');
const timetableGenerator = require('../services/timetableGenerator');

const router = express.Router();

// All admin routes require authentication
router.use(verifyAdmin);

// ==================== DEPARTMENTS ====================
router.get('/departments', async (req, res) => {
  try {
    const departments = await Department.findAll({
      include: [{ association: 'courses' }],
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: departments });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/departments', [
  body('name').notEmpty().trim(),
  body('code').notEmpty().trim().isLength({ max: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const department = await Department.create(req.body);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    console.error('Error creating department:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/departments/:id', [
  body('name').optional().notEmpty().trim(),
  body('code').optional().notEmpty().trim().isLength({ max: 10 })
], async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    await department.update(req.body);
    res.json({ success: true, data: department });
  } catch (error) {
    console.error('Error updating department:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/departments/:id', async (req, res) => {
  try {
    const department = await Department.findByPk(req.params.id);
    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    await department.destroy();
    res.json({ success: true, message: 'Department deleted' });
  } catch (error) {
    console.error('Error deleting department:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== COURSES ====================
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.findAll({
      include: [{ association: 'department' }],
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/courses', [
  body('name').notEmpty().trim(),
  body('code').notEmpty().trim(),
  body('departmentId').isInt(),
  body('duration').isInt({ min: 1, max: 10 }),
  body('maxSlotsPerDay').optional().isInt({ min: 1, max: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/courses/:id', [
  body('name').optional().notEmpty().trim(),
  body('code').optional().notEmpty().trim(),
  body('maxSlotsPerDay').optional().isInt({ min: 1, max: 10 })
], async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    await course.update(req.body);
    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    await course.destroy();
    res.json({ success: true, message: 'Course deleted' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== YEARS ====================
router.get('/years', async (req, res) => {
  try {
    const { courseId } = req.query;
    const where = courseId ? { courseId } : {};
    const years = await Year.findAll({
      where,
      include: [{ association: 'course' }],
      order: [['number', 'ASC']]
    });
    res.json({ success: true, data: years });
  } catch (error) {
    console.error('Error fetching years:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/years', [
  body('name').notEmpty().trim(),
  body('number').isInt({ min: 1 }),
  body('courseId').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const year = await Year.create(req.body);
    res.status(201).json({ success: true, data: year });
  } catch (error) {
    console.error('Error creating year:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/years/:id', [
  body('name').optional().notEmpty().trim(),
  body('number').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const year = await Year.findByPk(req.params.id);
    if (!year) {
      return res.status(404).json({ success: false, message: 'Year not found' });
    }
    await year.update(req.body);
    res.json({ success: true, data: year });
  } catch (error) {
    console.error('Error updating year:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/years/:id', async (req, res) => {
  try {
    const year = await Year.findByPk(req.params.id);
    if (!year) {
      return res.status(404).json({ success: false, message: 'Year not found' });
    }
    await year.destroy();
    res.json({ success: true, message: 'Year deleted' });
  } catch (error) {
    console.error('Error deleting year:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== SEMESTERS ====================
router.get('/semesters', async (req, res) => {
  try {
    const { yearId } = req.query;
    const where = yearId ? { yearId } : {};
    const semesters = await Semester.findAll({
      where,
      include: [{ association: 'year' }],
      order: [['number', 'ASC']]
    });
    res.json({ success: true, data: semesters });
  } catch (error) {
    console.error('Error fetching semesters:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/semesters', [
  body('name').notEmpty().trim(),
  body('number').isInt({ min: 1 }),
  body('yearId').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const semester = await Semester.create(req.body);
    res.status(201).json({ success: true, data: semester });
  } catch (error) {
    console.error('Error creating semester:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/semesters/:id', [
  body('name').optional().notEmpty().trim(),
  body('number').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const semester = await Semester.findByPk(req.params.id);
    if (!semester) {
      return res.status(404).json({ success: false, message: 'Semester not found' });
    }
    await semester.update(req.body);
    res.json({ success: true, data: semester });
  } catch (error) {
    console.error('Error updating semester:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/semesters/:id', async (req, res) => {
  try {
    const semester = await Semester.findByPk(req.params.id);
    if (!semester) {
      return res.status(404).json({ success: false, message: 'Semester not found' });
    }
    await semester.destroy();
    res.json({ success: true, message: 'Semester deleted' });
  } catch (error) {
    console.error('Error deleting semester:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== SECTIONS ====================
router.get('/sections', async (req, res) => {
  try {
    const { semesterId } = req.query;
    const where = semesterId ? { semesterId } : {};
    const sections = await Section.findAll({
      where,
      include: [{ association: 'semester' }],
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: sections });
  } catch (error) {
    console.error('Error fetching sections:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/sections', [
  body('name').notEmpty().trim().isLength({ max: 10 }),
  body('semesterId').isInt(),
  body('capacity').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const section = await Section.create(req.body);
    res.status(201).json({ success: true, data: section });
  } catch (error) {
    console.error('Error creating section:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/sections/:id', [
  body('name').optional().notEmpty().trim().isLength({ max: 10 }),
  body('capacity').optional().isInt({ min: 1 })
], async (req, res) => {
  try {
    const section = await Section.findByPk(req.params.id);
    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }
    await section.update(req.body);
    res.json({ success: true, data: section });
  } catch (error) {
    console.error('Error updating section:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/sections/:id', async (req, res) => {
  try {
    const section = await Section.findByPk(req.params.id);
    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }
    await section.destroy();
    res.json({ success: true, message: 'Section deleted' });
  } catch (error) {
    console.error('Error deleting section:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== SUBJECTS ====================
router.get('/subjects', async (req, res) => {
  try {
    const { semesterId } = req.query;
    const where = semesterId ? { semesterId } : {};
    const subjects = await Subject.findAll({
      where,
      include: [{ association: 'semester' }],
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: subjects });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/subjects', [
  body('name').notEmpty().trim(),
  body('code').notEmpty().trim(),
  body('semesterId').isInt(),
  body('credits').optional().isInt({ min: 1, max: 10 }),
  body('isLab').optional().isBoolean(),
  body('durationSlots').optional().isInt({ min: 1, max: 4 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    // Auto-set durationSlots for labs
    if (req.body.isLab && !req.body.durationSlots) {
      req.body.durationSlots = 2;
    }
    const subject = await Subject.create(req.body);
    res.status(201).json({ success: true, data: subject });
  } catch (error) {
    console.error('Error creating subject:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/subjects/:id', [
  body('name').optional().notEmpty().trim(),
  body('code').optional().notEmpty().trim(),
  body('credits').optional().isInt({ min: 1, max: 10 }),
  body('isLab').optional().isBoolean(),
  body('durationSlots').optional().isInt({ min: 1, max: 4 })
], async (req, res) => {
  try {
    const subject = await Subject.findByPk(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }
    // Auto-set durationSlots for labs
    if (req.body.isLab && !req.body.durationSlots) {
      req.body.durationSlots = 2;
    }
    await subject.update(req.body);
    res.json({ success: true, data: subject });
  } catch (error) {
    console.error('Error updating subject:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/subjects/:id', async (req, res) => {
  try {
    const subject = await Subject.findByPk(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }
    await subject.destroy();
    res.json({ success: true, message: 'Subject deleted' });
  } catch (error) {
    console.error('Error deleting subject:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== FACULTY ====================
router.get('/faculty', async (req, res) => {
  try {
    const { departmentId } = req.query;
    const where = departmentId ? { departmentId } : {};
    const faculty = await Faculty.findAll({
      where,
      include: [{ association: 'department' }],
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: faculty });
  } catch (error) {
    console.error('Error fetching faculty:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/faculty', [
  body('name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('employeeId').notEmpty().trim(),
  body('departmentId').isInt(),
  body('phone').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const faculty = await Faculty.create(req.body);
    res.status(201).json({ success: true, data: faculty });
  } catch (error) {
    console.error('Error creating faculty:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/faculty/:id', [
  body('name').optional().notEmpty().trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim()
], async (req, res) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id);
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    }
    await faculty.update(req.body);
    res.json({ success: true, data: faculty });
  } catch (error) {
    console.error('Error updating faculty:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/faculty/:id', async (req, res) => {
  try {
    const faculty = await Faculty.findByPk(req.params.id);
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    }
    await faculty.destroy();
    res.json({ success: true, message: 'Faculty deleted' });
  } catch (error) {
    console.error('Error deleting faculty:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== STUDENTS ====================
router.get('/students', async (req, res) => {
  try {
    const { sectionId } = req.query;
    const where = sectionId ? { sectionId } : {};
    const students = await Student.findAll({
      where,
      include: [{ association: 'section' }],
      order: [['rollNo', 'ASC']]
    });
    res.json({ success: true, data: students });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/students', [
  body('name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('rollNo').notEmpty().trim(),
  body('sectionId').isInt(),
  body('phone').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const student = await Student.create(req.body);
    res.status(201).json({ success: true, data: student });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/students/:id', [
  body('name').optional().notEmpty().trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim()
], async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    await student.update(req.body);
    res.json({ success: true, data: student });
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/students/:id', async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    await student.destroy();
    res.json({ success: true, message: 'Student deleted' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== CLASSROOMS ====================
router.get('/classrooms', async (req, res) => {
  try {
    const classrooms = await Classroom.findAll({
      order: [['roomNo', 'ASC']]
    });
    res.json({ success: true, data: classrooms });
  } catch (error) {
    console.error('Error fetching classrooms:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/classrooms', [
  body('roomNo').notEmpty().trim(),
  body('capacity').isInt({ min: 1 }),
  body('building').optional().trim(),
  body('floor').optional().isInt(),
  body('type').optional().isIn(['Lecture', 'Lab', 'Seminar', 'Other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const classroom = await Classroom.create(req.body);
    res.status(201).json({ success: true, data: classroom });
  } catch (error) {
    console.error('Error creating classroom:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/classrooms/:roomNo', [
  body('capacity').optional().isInt({ min: 1 }),
  body('building').optional().trim(),
  body('floor').optional().isInt(),
  body('type').optional().isIn(['Lecture', 'Lab', 'Seminar', 'Other'])
], async (req, res) => {
  try {
    const classroom = await Classroom.findByPk(req.params.roomNo);
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }
    await classroom.update(req.body);
    res.json({ success: true, data: classroom });
  } catch (error) {
    console.error('Error updating classroom:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/classrooms/:roomNo', async (req, res) => {
  try {
    const classroom = await Classroom.findByPk(req.params.roomNo);
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }
    await classroom.destroy();
    res.json({ success: true, message: 'Classroom deleted' });
  } catch (error) {
    console.error('Error deleting classroom:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== TIME SLOTS ====================
router.get('/timeslots', async (req, res) => {
  try {
    const timeSlots = await TimeSlot.findAll({
      order: [['slotNumber', 'ASC']]
    });
    res.json({ success: true, data: timeSlots });
  } catch (error) {
    console.error('Error fetching time slots:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.post('/timeslots', [
  body('startTime').matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
  body('endTime').matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
  body('slotNumber').isInt({ min: 1 }),
  body('isBreak').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const timeSlot = await TimeSlot.create(req.body);
    res.status(201).json({ success: true, data: timeSlot });
  } catch (error) {
    console.error('Error creating time slot:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.put('/timeslots/:id', [
  body('startTime').optional().matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
  body('endTime').optional().matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/),
  body('isBreak').optional().isBoolean()
], async (req, res) => {
  try {
    const timeSlot = await TimeSlot.findByPk(req.params.id);
    if (!timeSlot) {
      return res.status(404).json({ success: false, message: 'Time slot not found' });
    }
    await timeSlot.update(req.body);
    res.json({ success: true, data: timeSlot });
  } catch (error) {
    console.error('Error updating time slot:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

router.delete('/timeslots/:id', async (req, res) => {
  try {
    const timeSlot = await TimeSlot.findByPk(req.params.id);
    if (!timeSlot) {
      return res.status(404).json({ success: false, message: 'Time slot not found' });
    }
    await timeSlot.destroy();
    res.json({ success: true, message: 'Time slot deleted' });
  } catch (error) {
    console.error('Error deleting time slot:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ==================== TIMETABLE MANAGEMENT ====================
// Get all timetable entries
router.get('/timetable', async (req, res) => {
  try {
    const { sectionId, day, facultyId } = req.query;
    const where = {};
    if (sectionId) where.sectionId = sectionId;
    if (day) where.day = day;
    if (facultyId) where.facultyId = facultyId;

    const timetable = await Timetable.findAll({
      where,
      include: [
        { association: 'section', include: [{ association: 'semester' }] },
        { association: 'subject' },
        { association: 'faculty' },
        { association: 'classroom' },
        { association: 'timeSlot' }
      ],
      order: [
        ['day', 'ASC'],
        [{ model: TimeSlot, as: 'timeSlot' }, 'slotNumber', 'ASC']
      ]
    });
    res.json({ success: true, data: timetable });
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Create timetable entry with conflict checking
router.post('/timetable', [
  body('day').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  body('sectionId').isInt(),
  body('subjectId').isInt(),
  body('facultyId').isInt(),
  body('roomNo').notEmpty(),
  body('timeSlotId').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { day, sectionId, subjectId, facultyId, roomNo, timeSlotId } = req.body;

    // Verify all foreign keys exist
    const [section, subject, faculty, classroom, timeSlot] = await Promise.all([
      Section.findByPk(sectionId),
      Subject.findByPk(subjectId),
      Faculty.findByPk(facultyId),
      Classroom.findByPk(roomNo),
      TimeSlot.findByPk(timeSlotId)
    ]);

    if (!section || !subject || !faculty || !classroom || !timeSlot) {
      return res.status(400).json({ success: false, message: 'Invalid foreign key reference' });
    }

    // Check if time slot is a break
    if (timeSlot.isBreak) {
      return res.status(400).json({ success: false, message: 'Cannot assign classes to break slots' });
    }

    // Check for conflicts
    const conflicts = [];

    const sectionConflict = await Timetable.findOne({
      where: { day, sectionId, timeSlotId }
    });
    if (sectionConflict) {
      conflicts.push({
        type: 'section',
        message: `Section already has a class at this time slot on ${day}`
      });
    }

    const facultyConflict = await Timetable.findOne({
      where: { day, facultyId, timeSlotId }
    });
    if (facultyConflict) {
      conflicts.push({
        type: 'faculty',
        message: `Faculty is already assigned at this time slot on ${day}`
      });
    }

    const roomConflict = await Timetable.findOne({
      where: { day, roomNo, timeSlotId }
    });
    if (roomConflict) {
      conflicts.push({
        type: 'room',
        message: `Room is already booked at this time slot on ${day}`
      });
    }

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Timetable conflicts detected',
        conflicts
      });
    }

    // Create timetable entry
    const timetable = await Timetable.create({
      day,
      sectionId,
      subjectId,
      facultyId,
      roomNo,
      timeSlotId
    });

    const createdEntry = await Timetable.findByPk(timetable.id, {
      include: [
        { association: 'section' },
        { association: 'subject' },
        { association: 'faculty' },
        { association: 'classroom' },
        { association: 'timeSlot' }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Timetable entry created successfully',
      data: createdEntry
    });
  } catch (error) {
    console.error('Error creating timetable:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Update timetable entry
router.put('/timetable/:id', [
  body('day').optional().isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  body('sectionId').optional().isInt(),
  body('subjectId').optional().isInt(),
  body('facultyId').optional().isInt(),
  body('roomNo').optional().notEmpty(),
  body('timeSlotId').optional().isInt()
], async (req, res) => {
  try {
    const timetable = await Timetable.findByPk(req.params.id);
    if (!timetable) {
      return res.status(404).json({ success: false, message: 'Timetable entry not found' });
    }

    // Check conflicts for updated values
    const updateData = { ...req.body };
    const day = updateData.day || timetable.day;
    const sectionId = updateData.sectionId || timetable.sectionId;
    const facultyId = updateData.facultyId || timetable.facultyId;
    const roomNo = updateData.roomNo || timetable.roomNo;
    const timeSlotId = updateData.timeSlotId || timetable.timeSlotId;

    // Check conflicts (excluding current entry)
    const conflicts = [];
    const sectionConflict = await Timetable.findOne({
      where: { day, sectionId, timeSlotId, id: { [Op.ne]: timetable.id } }
    });
    if (sectionConflict) conflicts.push({ type: 'section', message: 'Section conflict' });

    const facultyConflict = await Timetable.findOne({
      where: { day, facultyId, timeSlotId, id: { [Op.ne]: timetable.id } }
    });
    if (facultyConflict) conflicts.push({ type: 'faculty', message: 'Faculty conflict' });

    const roomConflict = await Timetable.findOne({
      where: { day, roomNo, timeSlotId, id: { [Op.ne]: timetable.id } }
    });
    if (roomConflict) conflicts.push({ type: 'room', message: 'Room conflict' });

    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Timetable conflicts detected',
        conflicts
      });
    }

    await timetable.update(updateData);
    const updated = await Timetable.findByPk(timetable.id, {
      include: [
        { association: 'section' },
        { association: 'subject' },
        { association: 'faculty' },
        { association: 'classroom' },
        { association: 'timeSlot' }
      ]
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating timetable:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Delete timetable entry
router.delete('/timetable/:id', async (req, res) => {
  try {
    const timetable = await Timetable.findByPk(req.params.id);
    if (!timetable) {
      return res.status(404).json({ success: false, message: 'Timetable entry not found' });
    }
    await timetable.destroy();
    res.json({ success: true, message: 'Timetable entry deleted' });
  } catch (error) {
    console.error('Error deleting timetable:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Generate timetable automatically
router.post('/timetable/generate', [
  body('sectionId').isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { sectionId } = req.body;
    const result = await timetableGenerator.generateForSection(sectionId);
    res.json(result);
  } catch (error) {
    console.error('Error generating timetable:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get daily/weekly summary
router.get('/timetable/summary', async (req, res) => {
  try {
    const { day, sectionId } = req.query;
    const where = {};
    if (day) where.day = day;
    if (sectionId) where.sectionId = sectionId;

    const timetable = await Timetable.findAll({
      where,
      include: [
        { association: 'section' },
        { association: 'subject' },
        { association: 'faculty' },
        { association: 'classroom' },
        { association: 'timeSlot' }
      ],
      order: [
        ['day', 'ASC'],
        [{ model: TimeSlot, as: 'timeSlot' }, 'slotNumber', 'ASC']
      ]
    });

    // Group by day
    const summary = {};
    timetable.forEach(entry => {
      if (!summary[entry.day]) {
        summary[entry.day] = [];
      }
      summary[entry.day].push(entry);
    });

    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('Error fetching timetable summary:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;
