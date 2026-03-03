const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const talksPath = path.join(__dirname, 'talks.json');
let talksData = [];

// Read talks data synchronously for initial server setup
try {
  const data = fs.readFileSync(talksPath, 'utf8');
  talksData = JSON.parse(data);
} catch (err) {
  console.error('Error reading talks.json:', err);
  process.exit(1); // Exit if essential data cannot be loaded
}

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to serve talks data
app.get('/api/talks', (req, res) => {
  res.json(talksData);
});

// Catch-all for other routes to serve index.html (for client-side routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
