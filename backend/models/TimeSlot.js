const { DataTypes } = require('sequelize');

const TimeSlot = (sequelize) => sequelize.define('TimeSlot', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  startTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  endTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  slotNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    comment: 'Order of time slot in the day'
  },
  isBreak: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether this is a break slot (lunch break, etc.)'
  }
}, {
  tableName: 'time_slots',
  timestamps: true
});

module.exports = TimeSlot;

