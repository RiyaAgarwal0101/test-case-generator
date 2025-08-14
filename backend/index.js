
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const githubService = require('./githubService');
const aiService = require('./aiService');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/files', async (req, res) => {
  try {
    const { owner, repo } = req.query;
    if (!owner || !repo) return res.status(400).json({ error: "Missing owner or repo query params" });

    const files = await githubService.listFiles(owner, repo);
    res.json(files);
  } catch (err) {
    console.error('❌ /api/files error:', err.message);
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/tests/summaries', async (req, res) => {
  try {
    const filesContent = req.body.files;
    if (!Array.isArray(filesContent) || filesContent.length === 0) {
      return res.status(400).json({ error: "Invalid or empty files array" });
    }

    const summaries = await aiService.generateTestSummaries(filesContent);
    res.json(summaries);
  } catch (err) {
    console.error('❌ /api/tests/summaries error:', err.message);
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/tests/code', async (req, res) => {
  try {
    const { summary } = req.body;
    if (!summary) return res.status(400).json({ error: "Missing summary" });

    const code = await aiService.generateTestCode(summary);
    res.json({ code });
  } catch (err) {
    console.error('❌ /api/tests/code error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/pr', async (req, res) => {
  try {
    const { owner, repo, branch, files } = req.body;

    if (!owner || !repo || !branch || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: "Missing PR parameters" });
    }

    const result = await githubService.createPR(owner, repo, branch, files);
    res.json(result);
  } catch (err) {
    console.error('❌ /api/pr error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
