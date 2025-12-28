const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./models');
require('dotenv').config();


const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/meta', require('./routes/meta'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/timetable', require('./routes/timetable'));
app.use('/api/room', require('./routes/room'));
app.use('/api/faculty', require('./routes/faculty'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Timetable Management API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
const shouldAlter = process.env.DB_SYNC_ALTER === 'true';
const shouldForce = process.env.DB_SYNC_FORCE === 'true';

if (shouldAlter && shouldForce) {
  console.warn('Both DB_SYNC_ALTER and DB_SYNC_FORCE are true. Force sync will drop data.');
}

// Sync database and start server
sequelize.sync({ alter: shouldAlter, force: shouldForce })
  .then(() => {
    console.log('Database connected and synced');
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
    
    // Handle port already in use error
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`\n❌ Error: Port ${PORT} is already in use!`);
        console.error('To fix this:');
        console.error(`1. Find the process using port ${PORT}:`);
        console.error(`   Get-NetTCPConnection -LocalPort ${PORT} | Select-Object OwningProcess`);
        console.error(`2. Kill the process: Stop-Process -Id <PID> -Force`);
        console.error(`3. Or change the PORT in your .env file`);
        process.exit(1);
      } else {
        throw error;
      }
    });
  })
  .catch((error) => {
    console.error('Unable to connect to database:', error);
    process.exit(1);
  });

module.exports = app;

