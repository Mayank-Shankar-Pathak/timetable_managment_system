const bcrypt = require('bcrypt');
const {
  sequelize,
  Department,
  Course,
  Year,
  Semester,
  Section,
  Subject,
  Faculty,
  Student,
  Classroom,
  TimeSlot,
  Timetable,
  User,
  Admin
} = require('../models');

async function seed() {
  try {
    console.log('Starting database seeding...');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.sync({ force: true });
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✓ Database schema synced (force)');

    // Departments
    const dept1 = await Department.create({ name: 'Computer Science', code: 'CS' });
    const dept2 = await Department.create({ name: 'Electronics', code: 'EC' });
    const dept3 = await Department.create({ name: 'Mechanical', code: 'ME' });
    console.log('✓ Departments created');

    // Courses
    const course1 = await Course.create({
      name: 'B.Tech Computer Science',
      code: 'BT-CS',
      departmentId: dept1.id,
      duration: 4
    });
    const course2 = await Course.create({
      name: 'B.Tech Electronics',
      code: 'BT-EC',
      departmentId: dept2.id,
      duration: 4
    });
    console.log('✓ Courses created');

    // Years
    const year1Cs = await Year.create({ name: 'First Year', number: 1, courseId: course1.id });
    const year2Cs = await Year.create({ name: 'Second Year', number: 2, courseId: course1.id });
    const year1Ec = await Year.create({ name: 'First Year', number: 1, courseId: course2.id });
    console.log('✓ Years created');

    // Semesters
    const sem1Cs = await Semester.create({ name: 'Semester 1', number: 1, yearId: year1Cs.id });
    const sem2Cs = await Semester.create({ name: 'Semester 2', number: 2, yearId: year1Cs.id });
    const sem3Cs = await Semester.create({ name: 'Semester 3', number: 3, yearId: year2Cs.id });
    const sem1Ec = await Semester.create({ name: 'Semester 1', number: 1, yearId: year1Ec.id });
    console.log('✓ Semesters created');

    // Sections
    const section1 = await Section.create({ name: 'A', semesterId: sem1Cs.id, capacity: 60 });
    const section2 = await Section.create({ name: 'B', semesterId: sem1Cs.id, capacity: 60 });
    const section3 = await Section.create({ name: 'A', semesterId: sem2Cs.id, capacity: 60 });
    const section4 = await Section.create({ name: 'A', semesterId: sem1Ec.id, capacity: 60 });
    console.log('✓ Sections created');

    // Subjects
    const subj1 = await Subject.create({ name: 'Data Structures', code: 'CS101', semesterId: sem1Cs.id, credits: 4 });
    const subj2 = await Subject.create({ name: 'Algorithms', code: 'CS102', semesterId: sem1Cs.id, credits: 4 });
    const subj3 = await Subject.create({ name: 'Database Systems', code: 'CS201', semesterId: sem2Cs.id, credits: 4 });
    const subj4 = await Subject.create({ name: 'Digital Electronics', code: 'EC101', semesterId: sem1Ec.id, credits: 4 });
    console.log('✓ Subjects created');

    // Faculty
    const faculty1 = await Faculty.create({
      name: 'Dr. John Smith',
      email: 'john.smith@college.edu',
      employeeId: 'EMP001',
      departmentId: dept1.id,
      phone: '1234567890'
    });
    const faculty2 = await Faculty.create({
      name: 'Dr. Jane Doe',
      email: 'jane.doe@college.edu',
      employeeId: 'EMP002',
      departmentId: dept1.id,
      phone: '1234567891'
    });
    const faculty3 = await Faculty.create({
      name: 'Prof. Robert Brown',
      email: 'robert.brown@college.edu',
      employeeId: 'EMP003',
      departmentId: dept1.id,
      phone: '1234567892'
    });
    const faculty4 = await Faculty.create({
      name: 'Dr. Alice Johnson',
      email: 'alice.johnson@college.edu',
      employeeId: 'EMP004',
      departmentId: dept2.id,
      phone: '1234567893'
    });
    console.log('✓ Faculty created');

    // Students
    const student1 = await Student.create({
      name: 'Student One',
      email: 'student1@college.edu',
      rollNo: 'CS2021001',
      sectionId: section1.id,
      phone: '9876543210'
    });
    const student2 = await Student.create({
      name: 'Student Two',
      email: 'student2@college.edu',
      rollNo: 'CS2021002',
      sectionId: section1.id,
      phone: '9876543211'
    });
    const student3 = await Student.create({
      name: 'Student Three',
      email: 'student3@college.edu',
      rollNo: 'CS2022001',
      sectionId: section3.id,
      phone: '9876543212'
    });
    console.log('✓ Students created');

    // Classrooms
    const room1 = await Classroom.create({ roomNo: 'CS101', capacity: 60, building: 'Main Building', floor: 1, type: 'Lecture' });
    const room2 = await Classroom.create({ roomNo: 'CS102', capacity: 60, building: 'Main Building', floor: 1, type: 'Lecture' });
    const room3 = await Classroom.create({ roomNo: 'LAB101', capacity: 30, building: 'Lab Building', floor: 1, type: 'Lab' });
    const room4 = await Classroom.create({ roomNo: 'EC101', capacity: 60, building: 'Main Building', floor: 2, type: 'Lecture' });
    console.log('✓ Classrooms created');

    // Time Slots
    const slot1 = await TimeSlot.create({ startTime: '09:00:00', endTime: '10:00:00', slotNumber: 1 });
    const slot2 = await TimeSlot.create({ startTime: '10:00:00', endTime: '11:00:00', slotNumber: 2 });
    const slot3 = await TimeSlot.create({ startTime: '11:15:00', endTime: '12:15:00', slotNumber: 3 });
    const slot4 = await TimeSlot.create({ startTime: '12:15:00', endTime: '13:15:00', slotNumber: 4 });
    console.log('✓ Time slots created');

    // Admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    await Admin.create({
      email: 'admin@college.edu',
      password: adminPassword,
      name: 'System Admin'
    });
    console.log('✓ Admin created (admin@college.edu / admin123)');

    // Users
    const studentUserPassword = await bcrypt.hash('student123', 10);
    const studentUser = await User.create({
      email: 'student1@college.edu',
      password: studentUserPassword,
      role: 'student',
      studentId: student1.id
    });

    const facultyUserPassword = await bcrypt.hash('faculty123', 10);
    const facultyUser = await User.create({
      email: 'john.smith@college.edu',
      password: facultyUserPassword,
      role: 'faculty',
      facultyId: faculty1.id
    });
    console.log('✓ Users created');

    // Timetable entries
    await Timetable.bulkCreate([
      {
        day: 'Monday',
        sectionId: section1.id,
        subjectId: subj1.id,
        facultyId: faculty1.id,
        roomNo: room1.roomNo,
        timeSlotId: slot1.id
      },
      {
        day: 'Monday',
        sectionId: section1.id,
        subjectId: subj2.id,
        facultyId: faculty2.id,
        roomNo: room2.roomNo,
        timeSlotId: slot2.id
      },
      {
        day: 'Tuesday',
        sectionId: section3.id,
        subjectId: subj3.id,
        facultyId: faculty3.id,
        roomNo: room1.roomNo,
        timeSlotId: slot3.id
      },
      {
        day: 'Wednesday',
        sectionId: section4.id,
        subjectId: subj4.id,
        facultyId: faculty4.id,
        roomNo: room4.roomNo,
        timeSlotId: slot1.id
      }
    ]);
    console.log('✓ Timetable entries created');

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('Credentials:');
    console.log('- Admin: admin@college.edu / admin123');
    console.log('- Student user: student.login@college.edu / student123');
    console.log('- Faculty user: faculty.login@college.edu / faculty123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seed();
