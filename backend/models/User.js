const { DataTypes } = require('sequelize');

const User = (sequelize) => sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('student', 'faculty'),
    allowNull: false,
    defaultValue: 'student'
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'students',
      key: 'id'
    }
  },
  facultyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'faculty',
      key: 'id'
    }
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;

