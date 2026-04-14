const app = require('./app');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Routes available:');
  console.log('  POST http://localhost:3001/signup');
  console.log('  POST http://localhost:3001/login');
  console.log('  POST http://localhost:3001/forgot-password');
  console.log('  POST http://localhost:3001/check-welcome-emails');
});