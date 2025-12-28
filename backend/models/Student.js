const { DataTypes } = require('sequelize');

const Student = (sequelize) => sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  rollNo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  sectionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'sections',
      key: 'id'
    }
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: true
  }
}, {
  tableName: 'students',
  timestamps: true
});

module.exports = Student;

