const express = require('express');
const { Department, Course, Year, Semester, Section, Subject, TimeSlot } = require('../models');

const router = express.Router();

// Get all departments
router.get('/departments', async (req, res) => {
  try {
    const departments = await Department.findAll({
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: departments });
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get courses by department
router.get('/courses', async (req, res) => {
  try {
    const { departmentId } = req.query;
    
    if (!departmentId) {
      return res.status(400).json({ success: false, message: 'departmentId is required' });
    }

    const courses = await Course.findAll({
      where: { departmentId },
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get years by course
router.get('/years', async (req, res) => {
  try {
    const { courseId } = req.query;
    
    if (!courseId) {
      return res.status(400).json({ success: false, message: 'courseId is required' });
    }

    const years = await Year.findAll({
      where: { courseId },
      order: [['number', 'ASC']]
    });
    res.json({ success: true, data: years });
  } catch (error) {
    console.error('Error fetching years:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get semesters by year
router.get('/semesters', async (req, res) => {
  try {
    const { yearId } = req.query;
    
    if (!yearId) {
      return res.status(400).json({ success: false, message: 'yearId is required' });
    }

    const semesters = await Semester.findAll({
      where: { yearId },
      order: [['number', 'ASC']]
    });
    res.json({ success: true, data: semesters });
  } catch (error) {
    console.error('Error fetching semesters:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get sections by semester
router.get('/sections', async (req, res) => {
  try {
    const { semId } = req.query;
    
    if (!semId) {
      return res.status(400).json({ success: false, message: 'semId is required' });
    }

    const sections = await Section.findAll({
      where: { semesterId: semId },
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: sections });
  } catch (error) {
    console.error('Error fetching sections:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get subjects by semester
router.get('/subjects', async (req, res) => {
  try {
    const { semId } = req.query;
    
    if (!semId) {
      return res.status(400).json({ success: false, message: 'semId is required' });
    }

    const subjects = await Subject.findAll({
      where: { semesterId: semId },
      order: [['name', 'ASC']]
    });
    res.json({ success: true, data: subjects });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all time slots
router.get('/timeslots', async (req, res) => {
  try {
    const timeSlots = await TimeSlot.findAll({
      order: [['slotNumber', 'ASC']]
    });
    res.json({ success: true, data: timeSlots });
  } catch (error) {
    console.error('Error fetching time slots:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

