const { DataTypes } = require('sequelize');

const Subject = (sequelize) => sequelize.define('Subject', {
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
  semesterId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'semesters',
      key: 'id'
    }
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 3
  },
  isLab: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether this is a lab subject'
  },
  durationSlots: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: 'Number of consecutive time slots this subject occupies (labs: 2, theory: 1)'
  },
  facultyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'faculty',
      key: 'id'
    },
    comment: 'Faculty assigned to teach this subject'
  }
}, {
  tableName: 'subjects',
  timestamps: true
});

module.exports = Subject;

