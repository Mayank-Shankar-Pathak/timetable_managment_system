const { DataTypes } = require('sequelize');

const Semester = (sequelize) => sequelize.define('Semester', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'e.g., Semester 1, Semester 2'
  },
  number: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Semester number: 1, 2, etc.'
  },
  yearId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'years',
      key: 'id'
    }
  }
}, {
  tableName: 'semesters',
  timestamps: true
});

module.exports = Semester;

