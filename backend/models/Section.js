const { DataTypes } = require('sequelize');

const Section = (sequelize) => sequelize.define('Section', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(10),
    allowNull: false,
    comment: 'e.g., A, B, C'
  },
  semesterId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'semesters',
      key: 'id'
    }
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 60
  }
}, {
  tableName: 'sections',
  timestamps: true
});

module.exports = Section;

