// Holt die Web-Version (../index.html) in die App, damit beide immer gleich sind.
const fs = require('fs'), path = require('path');
fs.mkdirSync(path.join(__dirname, 'web'), { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'index.html'), path.join(__dirname, 'web', 'index.html'));
