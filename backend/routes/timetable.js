const express = require('express');
const { Timetable, Section, Semester, Year, Course, TimeSlot } = require('../models');
const { Op } = require('sequelize');

const router = express.Router();

// Get timetable by filters
router.get('/', async (req, res) => {
  try {
    const { courseId, yearId, semId, sectionId } = req.query;

    let whereClause = {};

    // If sectionId is provided, use it directly
    if (sectionId) {
      whereClause.sectionId = sectionId;
    } else if (semId) {
      // If semId is provided, get all sections for that semester
      const sections = await Section.findAll({
        where: { semesterId: semId },
        attributes: ['id']
      });
      whereClause.sectionId = { [Op.in]: sections.map(s => s.id) };
    } else if (yearId) {
      // If yearId is provided, get all semesters for that year, then sections
      const semesters = await Semester.findAll({
        where: { yearId },
        attributes: ['id']
      });
      const sections = await Section.findAll({
        where: { semesterId: { [Op.in]: semesters.map(s => s.id) } },
        attributes: ['id']
      });
      whereClause.sectionId = { [Op.in]: sections.map(s => s.id) };
    } else if (courseId) {
      // If courseId is provided, get all years, then semesters, then sections
      const years = await Year.findAll({
        where: { courseId },
        attributes: ['id']
      });
      const semesters = await Semester.findAll({
        where: { yearId: { [Op.in]: years.map(y => y.id) } },
        attributes: ['id']
      });
      const sections = await Section.findAll({
        where: { semesterId: { [Op.in]: semesters.map(s => s.id) } },
        attributes: ['id']
      });
      whereClause.sectionId = { [Op.in]: sections.map(s => s.id) };
    }

    const timetable = await Timetable.findAll({
      where: whereClause,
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

    // Group by day and time slot for easier frontend rendering
    const grouped = {};
    timetable.forEach(entry => {
      if (!grouped[entry.day]) {
        grouped[entry.day] = {};
      }
      grouped[entry.day][entry.timeSlot.slotNumber] = {
        id: entry.id,
        subject: entry.subject.name,
        subjectCode: entry.subject.code,
        faculty: entry.faculty.name,
        room: entry.roomNo,
        timeSlot: {
          id: entry.timeSlot.id,
          startTime: entry.timeSlot.startTime,
          endTime: entry.timeSlot.endTime,
          slotNumber: entry.timeSlot.slotNumber
        },
        section: entry.section.name,
        sectionId: entry.sectionId
      };
    });

    res.json({ success: true, data: grouped });
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

