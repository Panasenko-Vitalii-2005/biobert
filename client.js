const { io } = require('socket.io-client');

const token = '';

const socket = io('http://localhost:3000', {
  auth: { token },
});

socket.on('connect', () => {
  console.log('Succesfull');
  socket.emit('question', { text: 'test' });
});

socket.on('answer', (data) => {
  console.log('answer:', data);
});

socket.on('connect_error', (err) => {
  console.error('Error:', err.message);
});
