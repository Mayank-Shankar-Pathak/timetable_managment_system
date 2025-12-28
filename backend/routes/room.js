const express = require('express');
const { Timetable, TimeSlot, Classroom } = require('../models');
const { Op } = require('sequelize');

const router = express.Router();

// Get room availability
router.get('/:roomNo/availability', async (req, res) => {
  try {
    const { roomNo } = req.params;
    const { day } = req.query;

    // Verify room exists
    const room = await Classroom.findByPk(roomNo);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    // Get all time slots
    const allTimeSlots = await TimeSlot.findAll({
      order: [['slotNumber', 'ASC']]
    });

    // Get booked time slots for the room on the specified day
    let bookedSlots = [];
    if (day) {
      const bookings = await Timetable.findAll({
        where: {
          roomNo,
          day
        },
        include: [{ association: 'timeSlot' }]
      });
      bookedSlots = bookings.map(b => b.timeSlotId);
    } else {
      // If no day specified, get all bookings for the room
      const bookings = await Timetable.findAll({
        where: { roomNo },
        include: [{ association: 'timeSlot' }]
      });
      bookedSlots = bookings.map(b => ({
        day: b.day,
        timeSlotId: b.timeSlotId
      }));
    }

    // Determine free slots
    const availability = allTimeSlots.map(slot => {
      if (day) {
        const isBooked = bookedSlots.includes(slot.id);
        return {
          timeSlotId: slot.id,
          slotNumber: slot.slotNumber,
          startTime: slot.startTime,
          endTime: slot.endTime,
          available: !isBooked
        };
      } else {
        // Group by day
        const bookedOnDay = bookedSlots.filter(b => b.timeSlotId === slot.id);
        return {
          timeSlotId: slot.id,
          slotNumber: slot.slotNumber,
          startTime: slot.startTime,
          endTime: slot.endTime,
          bookedDays: bookedOnDay.map(b => b.day)
        };
      }
    });

    res.json({
      success: true,
      data: {
        roomNo: room.roomNo,
        capacity: room.capacity,
        building: room.building,
        day: day || 'all',
        timeSlots: availability
      }
    });
  } catch (error) {
    console.error('Error fetching room availability:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

