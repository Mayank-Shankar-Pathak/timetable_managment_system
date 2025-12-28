const { Sequelize } = require("sequelize");
const dotenv = require("dotenv");

// Load .env variables
dotenv.config();

const dbName = process.env.DB_NAME || "college_timetable";
const dbUser = process.env.DB_USER || "root";
// Strip quotes if present (dotenv sometimes includes them)
const dbPassword = (process.env.DB_PASSWORD || "").replace(/^["']|["']$/g, "");
const dbHost = process.env.DB_HOST || "localhost";
const dbPort = Number(process.env.DB_PORT) || 3306;
const isDev = process.env.NODE_ENV === "development";

// Create Sequelize instance
// Using connection URI format to better handle special characters in password
const dbUri = process.env.DATABASE_URL || 
  `mysql://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPassword)}@${dbHost}:${dbPort}/${dbName}`;

const sequelize = new Sequelize(dbUri, {
  dialect: "mysql",
  logging: isDev ? console.log : false,
  dialectOptions: {
    // Additional options if needed
  }
});

// Database connection test
sequelize.authenticate()
  .then(() => console.log("MySQL Connected Successfully"))
  .catch(err => {
    console.error("MySQL Connection Error:", err.message);
    if (err.name === 'SequelizeAccessDeniedError') {
      console.error("\n⚠️  MySQL Access Denied Error!");
      console.error("Please check your MySQL credentials in the .env file:");
      console.error(`  - DB_USER: ${dbUser}`);
      console.error(`  - DB_PASSWORD: ${dbPassword ? '***' : '(empty - if MySQL has no password, leave this empty)'}`);
      console.error(`  - DB_HOST: ${dbHost}`);
      console.error(`  - DB_PORT: ${dbPort}`);
      console.error("\nTo fix this:");
      console.error("1. Open backend/.env file");
      console.error("2. Set DB_PASSWORD to your MySQL root password");
      console.error("3. If MySQL has no password, leave DB_PASSWORD empty");
      console.error("4. Make sure MySQL server is running");
    }
  });


// Import models
const Department = require("./Department")(sequelize);
const Course = require("./Course")(sequelize);
const Year = require("./Year")(sequelize);
const Semester = require("./Semester")(sequelize);
const Section = require("./Section")(sequelize);
const Subject = require("./Subject")(sequelize);
const Faculty = require("./Faculty")(sequelize);
const Student = require("./Student")(sequelize);
const Classroom = require("./Classroom")(sequelize);
const TimeSlot = require("./TimeSlot")(sequelize);
const Timetable = require("./Timetable")(sequelize);
const User = require("./User")(sequelize);
const Admin = require("./Admin")(sequelize);

// Associations
Department.hasMany(Course, { foreignKey: 'departmentId', as: 'courses' });
Course.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

Course.hasMany(Year, { foreignKey: 'courseId', as: 'years' });
Year.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Year.hasMany(Semester, { foreignKey: 'yearId', as: 'semesters' });
Semester.belongsTo(Year, { foreignKey: 'yearId', as: 'year' });

Semester.hasMany(Section, { foreignKey: 'semesterId', as: 'sections' });
Section.belongsTo(Semester, { foreignKey: 'semesterId', as: 'semester' });

Semester.hasMany(Subject, { foreignKey: 'semesterId', as: 'subjects' });
Subject.belongsTo(Semester, { foreignKey: 'semesterId', as: 'semester' });

Faculty.hasMany(Subject, { foreignKey: 'facultyId', as: 'subjects' });
Subject.belongsTo(Faculty, { foreignKey: 'facultyId', as: 'faculty' });

Faculty.hasMany(Timetable, { foreignKey: 'facultyId', as: 'timetables' });
Timetable.belongsTo(Faculty, { foreignKey: 'facultyId', as: 'faculty' });

Subject.hasMany(Timetable, { foreignKey: 'subjectId', as: 'timetables' });
Timetable.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });

Section.hasMany(Timetable, { foreignKey: 'sectionId', as: 'timetables' });
Timetable.belongsTo(Section, { foreignKey: 'sectionId', as: 'section' });

Classroom.hasMany(Timetable, { foreignKey: 'roomNo', as: 'timetables' });
Timetable.belongsTo(Classroom, { foreignKey: 'roomNo', as: 'classroom' });

TimeSlot.hasMany(Timetable, { foreignKey: 'timeSlotId', as: 'timetables' });
Timetable.belongsTo(TimeSlot, { foreignKey: 'timeSlotId', as: 'timeSlot' });

Student.belongsTo(Section, { foreignKey: 'sectionId', as: 'section' });
Section.hasMany(Student, { foreignKey: 'sectionId', as: 'students' });

User.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });
Student.hasOne(User, { foreignKey: 'studentId', as: 'user' });

User.belongsTo(Faculty, { foreignKey: 'facultyId', as: 'faculty' });
Faculty.hasOne(User, { foreignKey: 'facultyId', as: 'user' });

// Export
module.exports = {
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
};
