const { DataTypes } = require('sequelize');

const Year = (sequelize) => sequelize.define('Year', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: 'e.g., First Year, Second Year'
  },
  number: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Year number: 1, 2, 3, etc.'
  },
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
  }
}, {
  tableName: 'years',
  timestamps: true
});

module.exports = Year;

