const { DataTypes } = require('sequelize');

const Faculty = (sequelize) => sequelize.define('Faculty', {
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
  employeeId: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  departmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'departments',
      key: 'id'
    }
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: true
  }
}, {
  tableName: 'faculty',
  timestamps: true
});

module.exports = Faculty;

