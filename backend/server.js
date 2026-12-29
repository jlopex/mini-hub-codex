const { createApp } = require('./app');

createApp().listen(3000, () => {
  console.log('Backend listening on http://localhost:3000');
});
