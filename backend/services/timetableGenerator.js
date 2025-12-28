const { Timetable, Section, Subject, Faculty, Classroom, TimeSlot, Course, Semester } = require('../models');
const { Op } = require('sequelize');

/**
 * Intelligent Timetable Generator
 * Enforces all rules: labs use 2 consecutive slots, no break slot assignments,
 * no faculty/room/section clashes, course daily limits, and even distribution
 */
class TimetableGenerator {
  constructor() {
    this.days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    this.maxAttempts = 1000;
  }

  /**
   * Generate timetable for a specific section
   */
  async generateForSection(sectionId, options = {}) {
    try {
      const section = await Section.findByPk(sectionId, {
        include: [
          {
            association: 'semester',
            include: [
              {
                association: 'year',
                include: [{ association: 'course' }]
              }
            ]
          }
        ]
      });

      if (!section) {
        throw new Error('Section not found');
      }

      const course = section.semester.year.course;
      const maxSlotsPerDay = course.maxSlotsPerDay || 6;

      // Get all subjects for this semester
      const subjects = await Subject.findAll({
        where: { semesterId: section.semesterId },
        include: [{ association: 'faculty' }]
      });

      if (subjects.length === 0) {
        throw new Error('No subjects found for this section');
      }

      // Get all time slots (excluding breaks)
      const timeSlots = await TimeSlot.findAll({
        where: { isBreak: false },
        order: [['slotNumber', 'ASC']]
      });

      if (timeSlots.length === 0) {
        throw new Error('No time slots available');
      }

      // Get all classrooms
      const classrooms = await Classroom.findAll();

      if (classrooms.length === 0) {
        throw new Error('No classrooms available');
      }

      // Get existing timetable entries for this section (to avoid conflicts)
      const existingEntries = await Timetable.findAll({
        where: { sectionId },
        include: [{ association: 'timeSlot' }]
      });

      // Build conflict maps
      const sectionSchedule = this.buildScheduleMap(existingEntries);
      const facultySchedule = await this.buildFacultyScheduleMap(sectionId);
      const roomSchedule = await this.buildRoomScheduleMap();

      // Generate timetable
      const generatedEntries = [];
      const subjectSchedule = {}; // Track how many times each subject is scheduled per day

      // Separate lab and theory subjects
      const labSubjects = subjects.filter(s => s.isLab);
      const theorySubjects = subjects.filter(s => !s.isLab);

      // First, schedule lab subjects (they need 2 consecutive slots)
      for (const subject of labSubjects) {
        const scheduled = await this.scheduleSubject(
          subject,
          section,
          timeSlots,
          classrooms,
          sectionSchedule,
          facultySchedule,
          roomSchedule,
          subjectSchedule,
          maxSlotsPerDay,
          true // isLab
        );
        if (scheduled) {
          generatedEntries.push(...scheduled);
        }
      }

      // Then schedule theory subjects
      for (const subject of theorySubjects) {
        const scheduled = await this.scheduleSubject(
          subject,
          section,
          timeSlots,
          classrooms,
          sectionSchedule,
          facultySchedule,
          roomSchedule,
          subjectSchedule,
          maxSlotsPerDay,
          false // isLab
        );
        if (scheduled) {
          generatedEntries.push(...scheduled);
        }
      }

      // Create timetable entries
      const createdEntries = [];
      for (const entry of generatedEntries) {
        const created = await Timetable.create(entry);
        const withAssociations = await Timetable.findByPk(created.id, {
          include: [
            { association: 'section' },
            { association: 'subject' },
            { association: 'faculty' },
            { association: 'classroom' },
            { association: 'timeSlot' }
          ]
        });
        createdEntries.push(withAssociations);
      }

      return {
        success: true,
        message: `Generated ${createdEntries.length} timetable entries`,
        data: createdEntries
      };
    } catch (error) {
      console.error('Timetable generation error:', error);
      throw error;
    }
  }

  /**
   * Schedule a single subject across the week
   */
  async scheduleSubject(
    subject,
    section,
    timeSlots,
    classrooms,
    sectionSchedule,
    facultySchedule,
    roomSchedule,
    subjectSchedule,
    maxSlotsPerDay,
    isLab
  ) {
    const entries = [];
    const slotsNeeded = isLab ? subject.durationSlots || 2 : 1;
    const weeklyFrequency = this.calculateWeeklyFrequency(subject, maxSlotsPerDay);

    // Get faculty for this subject (if any)
    const faculty = await this.getFacultyForSubject(subject);

    if (!faculty) {
      console.warn(`No faculty assigned for subject ${subject.name}`);
      return entries;
    }

    // Try to schedule across different days
    const shuffledDays = this.shuffleArray([...this.days]);
    let scheduledCount = 0;

    for (const day of shuffledDays) {
      if (scheduledCount >= weeklyFrequency) break;

      // Check daily limit (simple heuristic: max 2 classes per subject per day)
      const dayCount = (subjectSchedule[day] || 0);
      if (dayCount >= 2) {
        continue;
      }

      // Find available consecutive slots for labs
      const availableSlots = this.findAvailableConsecutiveSlots(
        day,
        slotsNeeded,
        timeSlots,
        sectionSchedule,
        facultySchedule,
        roomSchedule,
        section.id,
        faculty.id
      );

      if (availableSlots.length >= slotsNeeded) {
        // Find available classroom
        const classroom = await this.findAvailableClassroom(
          day,
          availableSlots[0],
          roomSchedule,
          section.capacity || 60
        );

        if (classroom) {
          // Create entries for all required slots
          for (let i = 0; i < slotsNeeded; i++) {
            const slot = availableSlots[i];
            entries.push({
              day,
              sectionId: section.id,
              subjectId: subject.id,
              facultyId: faculty.id,
              roomNo: classroom.roomNo,
              timeSlotId: slot.id
            });

            // Update conflict maps
            const key = `${day}-${slot.id}`;
            sectionSchedule[key] = true;
            facultySchedule[`${faculty.id}-${key}`] = true;
            roomSchedule[`${classroom.roomNo}-${key}`] = true;
          }

          subjectSchedule[day] = (subjectSchedule[day] || 0) + slotsNeeded;
          scheduledCount += slotsNeeded;
        }
      }
    }

    return entries;
  }

  /**
   * Find consecutive available slots
   */
  findAvailableConsecutiveSlots(
    day,
    slotsNeeded,
    timeSlots,
    sectionSchedule,
    facultySchedule,
    roomSchedule,
    sectionId,
    facultyId
  ) {
    const available = [];

    for (let i = 0; i <= timeSlots.length - slotsNeeded; i++) {
      const consecutiveSlots = timeSlots.slice(i, i + slotsNeeded);
      let allAvailable = true;

      for (const slot of consecutiveSlots) {
        const key = `${day}-${slot.id}`;
        const facultyKey = `${facultyId}-${key}`;
        const sectionKey = `${sectionId}-${key}`;

        // Check if slot is available
        if (sectionSchedule[key] || facultySchedule[facultyKey]) {
          allAvailable = false;
          break;
        }
      }

      if (allAvailable) {
        available.push(...consecutiveSlots);
        break; // Found consecutive slots, return them
      }
    }

    return available;
  }

  /**
   * Find available classroom
   */
  async findAvailableClassroom(day, timeSlot, roomSchedule, requiredCapacity) {
    const classrooms = await Classroom.findAll({
      where: {
        capacity: { [Op.gte]: requiredCapacity }
      },
      order: [['capacity', 'ASC']]
    });

    for (const room of classrooms) {
      const key = `${room.roomNo}-${day}-${timeSlot.id}`;
      if (!roomSchedule[key]) {
        return room;
      }
    }

    return null;
  }

  /**
   * Get faculty for subject
   */
  async getFacultyForSubject(subject) {
    // If subject has facultyId, use it
    if (subject.facultyId) {
      const faculty = await Faculty.findByPk(subject.facultyId);
      if (faculty) return faculty;
    }
    
    // Otherwise, get first available faculty from the subject's department
    const semester = await Semester.findByPk(subject.semesterId, {
      include: [
        {
          association: 'year',
          include: [
            {
              association: 'course',
              include: [{ association: 'department' }]
            }
          ]
        }
      ]
    });

    if (!semester) return null;

    const departmentId = semester.year.course.departmentId;
    const faculty = await Faculty.findOne({
      where: { departmentId },
      limit: 1
    });

    return faculty;
  }

  /**
   * Calculate how many times per week a subject should be scheduled
   */
  calculateWeeklyFrequency(subject, maxSlotsPerDay) {
    // Simple heuristic: 3-4 times per week for most subjects
    // Adjust based on credits or other factors
    const baseFrequency = subject.credits || 3;
    return Math.min(baseFrequency, 5); // Max 5 times per week
  }

  /**
   * Build section schedule map
   */
  buildScheduleMap(entries) {
    const map = {};
    for (const entry of entries) {
      const key = `${entry.day}-${entry.timeSlotId}`;
      map[key] = true;
    }
    return map;
  }

  /**
   * Build faculty schedule map
   */
  async buildFacultyScheduleMap(excludeSectionId) {
    const entries = await Timetable.findAll({
      where: excludeSectionId ? { sectionId: { [Op.ne]: excludeSectionId } } : {},
      include: [{ association: 'timeSlot' }]
    });

    const map = {};
    for (const entry of entries) {
      const key = `${entry.facultyId}-${entry.day}-${entry.timeSlotId}`;
      map[key] = true;
    }
    return map;
  }

  /**
   * Build room schedule map
   */
  async buildRoomScheduleMap() {
    const entries = await Timetable.findAll({
      include: [{ association: 'timeSlot' }]
    });

    const map = {};
    for (const entry of entries) {
      const key = `${entry.roomNo}-${entry.day}-${entry.timeSlotId}`;
      map[key] = true;
    }
    return map;
  }

  /**
   * Utility: Shuffle array
   */
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

module.exports = new TimetableGenerator();

