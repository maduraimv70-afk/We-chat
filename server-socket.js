// server.js
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve index.html from /public

// In-memory messages array (id, username, text, ts)
let messages = [];
let nextId = 1;

// POST /send  {username, text}
app.post('/send', (req, res) => {
  const { username, text } = req.body;
  if(!username || !text) return res.status(400).json({error:'missing'});
  const m = { id: nextId++, username: String(username).slice(0,50), text: String(text).slice(0,1000), ts: Date.now() };
  messages.push(m);
  // keep small: cap messages
  if(messages.length > 1000) messages = messages.slice(-500);
  res.json({ ok:true, message: m });
});

// GET /messages?since=timestamp
app.get('/messages', (req, res) => {
  const since = parseInt(req.query.since) || 0;
  const newMsgs = messages.filter(m => m.ts > since);
  res.json({ messages: newMsgs });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('Server listening on', PORT));
