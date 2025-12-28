const { DataTypes } = require('sequelize');

const Timetable = (sequelize) => sequelize.define('Timetable', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  day: {
    type: DataTypes.ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
    allowNull: false
  },
  sectionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'sections',
      key: 'id'
    }
  },
  subjectId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'subjects',
      key: 'id'
    }
  },
  facultyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'faculty',
      key: 'id'
    }
  },
  roomNo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    references: {
      model: 'classrooms',
      key: 'roomNo'
    }
  },
  timeSlotId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'time_slots',
      key: 'id'
    }
  }
}, {
  tableName: 'timetable',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['day', 'sectionId', 'timeSlotId'],
      name: 'unique_section_timeslot_day'
    }
  ]
});

module.exports = Timetable;

