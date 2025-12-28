const express = require('express');
const { Timetable, Faculty, TimeSlot } = require('../models');

const router = express.Router();

// Get faculty timetable
router.get('/:facultyId/timetable', async (req, res) => {
  try {
    const { facultyId } = req.params;

    // Verify faculty exists
    const faculty = await Faculty.findByPk(facultyId);
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty not found' });
    }

    // Get all timetable entries for this faculty
    const timetable = await Timetable.findAll({
      where: { facultyId },
      include: [
        { association: 'section', include: [{ association: 'semester' }] },
        { association: 'subject' },
        { association: 'classroom' },
        { association: 'timeSlot' }
      ],
      order: [
        ['day', 'ASC'],
        [{ model: TimeSlot, as: 'timeSlot' }, 'slotNumber', 'ASC']
      ]
    });

    // Group by day
    const grouped = {};
    timetable.forEach(entry => {
      if (!grouped[entry.day]) {
        grouped[entry.day] = [];
      }
      grouped[entry.day].push({
        id: entry.id,
        subject: entry.subject.name,
        subjectCode: entry.subject.code,
        section: entry.section.name,
        room: entry.roomNo,
        timeSlot: {
          id: entry.timeSlot.id,
          startTime: entry.timeSlot.startTime,
          endTime: entry.timeSlot.endTime,
          slotNumber: entry.timeSlot.slotNumber
        }
      });
    });

    res.json({
      success: true,
      data: {
        faculty: {
          id: faculty.id,
          name: faculty.name,
          email: faculty.email,
          employeeId: faculty.employeeId
        },
        timetable: grouped
      }
    });
  } catch (error) {
    console.error('Error fetching faculty timetable:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

