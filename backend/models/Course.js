const { DataTypes } = require('sequelize');

const Course = (sequelize) => sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  code: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  departmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'departments',
      key: 'id'
    }
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Duration in years'
  },
  maxSlotsPerDay: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 6,
    comment: 'Maximum number of time slots per day (BTech: 6, BBA/MBA: 5)'
  }
}, {
  tableName: 'courses',
  timestamps: true
});

module.exports = Course;

