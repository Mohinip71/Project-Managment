const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 4000;
const DATA_FILE = path.join(__dirname, 'tasks.json');

app.use(cors());
app.use(express.json());

function readStore() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2), 'utf8');
      return {};
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    console.error('Error reading tasks.json:', err);
    return {};
  }
}

function writeStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, file: 'tasks.json' });
});

app.get('/api/tasks', (req, res) => {
  const workspace = String(req.query.workspace || '').trim();
  if (!workspace) {
    return res.status(400).json({ error: 'workspace query parameter is required' });
  }
  const store = readStore();
  const tasks = Array.isArray(store[workspace]) ? store[workspace] : [];
  return res.json({ tasks });
});

app.put('/api/tasks', (req, res) => {
  const { workspace, tasks } = req.body || {};
  if (typeof workspace !== 'string' || !workspace.trim() || !Array.isArray(tasks)) {
    return res.status(400).json({ error: 'workspace (string) and tasks (array) are required' });
  }
  const store = readStore();
  store[workspace.trim()] = tasks;
  writeStore(store);
  return res.json({ ok: true, workspace: workspace.trim(), count: tasks.length });
});

app.listen(PORT, () => {
  console.log(`Task API listening on http://localhost:${PORT}`);
});
