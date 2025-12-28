const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { Admin, User, Student, Faculty } = require('../models');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'timetable-secret';

// Admin login
router.post('/Admin/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, admin.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, role: 'admin' },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// User login (student or faculty)
router.post('/user/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
      include: [
        { association: 'student', required: false },
        { association: 'faculty', required: false }
      ]
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const profile = user.role === 'student' ? user.student : user.faculty;

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile
      }
    });

  } catch (error) {
    console.error('User login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


// User registration
router.post('/user/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['student', 'faculty']),
  body('profileId').optional().isInt()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password, role, profileId } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const payload = { email, role };
    const hashedPassword = await bcrypt.hash(password, 10);
    payload.password = hashedPassword;

    if (role === 'student' && profileId) {
      const student = await Student.findByPk(profileId);
      if (!student) {
        return res.status(400).json({ success: false, message: 'Invalid student profile' });
      }

      const linked = await User.findOne({ where: { studentId: profileId } });
      if (linked) {
        return res.status(400).json({ success: false, message: 'Student already linked to a user' });
      }

      payload.studentId = student.id;
    }

    if (role === 'faculty' && profileId) {
      const faculty = await Faculty.findByPk(profileId);
      if (!faculty) {
        return res.status(400).json({ success: false, message: 'Invalid faculty profile' });
      }

      const linked = await User.findOne({ where: { facultyId: profileId } });
      if (linked) {
        return res.status(400).json({ success: false, message: 'Faculty already linked to a user' });
      }

      payload.facultyId = faculty.id;
    }

    const user = await User.create(payload);

    const token = jwt.sign(
      { id: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    const userWithProfile = await User.findByPk(user.id, {
      include: [
        { association: 'student', required: false },
        { association: 'faculty', required: false }
      ]
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profile: user.role === 'student' ? userWithProfile?.student : userWithProfile?.faculty
      }
    });
  } catch (error) {
    console.error('User registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;

