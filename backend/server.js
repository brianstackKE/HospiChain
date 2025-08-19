const express = require('express');
const cors = require('cors');
const path = require('path');
const Web3 = require('web3');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Web3
let web3;
try {
    // Connect to local blockchain (Ganache) or Ethereum network
    web3 = new Web3(process.env.WEB3_PROVIDER || 'http://localhost:8545');
    console.log('Connected to Web3 provider');
} catch (error) {
    console.error('Error connecting to Web3 provider:', error);
}

// Basic route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// API endpoint to check Web3 connection
app.get('/api/web3-status', (req, res) => {
    if (web3) {
        res.json({ connected: true, network: process.env.WEB3_PROVIDER || 'local' });
    } else {
        res.json({ connected: false, error: 'Web3 not initialized' });
    }
});

// Explicitly serve JavaScript files
app.get('/frontend/js/:file', (req, res) => {
  const file = req.params.file;
  const filePath = path.join(__dirname, '../frontend/js', file);
  console.log(`Attempting to serve: ${filePath}`); // Log the file path

  // Check if the file exists
  if (require('fs').existsSync(filePath)) {
    res.setHeader('Content-Type', 'application/javascript'); // Set the correct MIME type
    res.sendFile(filePath);
  } else {
    console.error(`File not found: ${filePath}`); // Log if the file is not found
    res.status(404).send('File not found');
  }
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Make sure you have MetaMask installed and connected to the correct network');
}); 