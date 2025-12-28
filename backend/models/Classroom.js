const { DataTypes } = require('sequelize');

const Classroom = (sequelize) => sequelize.define('Classroom', {
  roomNo: {
    type: DataTypes.STRING(20),
    primaryKey: true
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  building: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  floor: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  type: {
    type: DataTypes.STRING(20),
    allowNull: true,
    defaultValue: 'Lecture',
    comment: 'Lecture, Lab, Seminar, etc.'
  }
}, {
  tableName: 'classrooms',
  timestamps: true
});

module.exports = Classroom;

