import React, { useState, useEffect } from 'react';
import axios from 'axios';

function FilePicker({ owner, repo, onGenerate }) {
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (!owner || !repo) return;

    axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/files?owner=${owner}&repo=${repo}`)
      .then(res => setFiles(res.data))
      .catch(err => {
        console.error("❌ Failed to fetch files:", err);
        alert("Failed to load files: " + err.message);
      });
  }, [owner, repo]);

  const toggleFile = (file) => {
    setSelected(prev =>
      prev.includes(file) ? prev.filter(f => f !== file) : [...prev, file]
    );
  };
  const handleGenerate = async () => {
    try {
      const fileContents = await Promise.all(selected.map(async (filePath) => {
        const res = await axios.get(
          `https://raw.githubusercontent.com/${owner}/${repo}/main/${filePath}`
        );
        return `// ${filePath}\n${res.data}`;
      }));
      onGenerate(fileContents);
    } catch (err) {
      console.error("❌ Failed to fetch file contents:", err);
      alert("Error fetching file content from GitHub");
    }
  };

  return (
    <div>
      <h3>Select Files:</h3>
      {files.map((file, idx) => (
        <div key={idx}>
          <input
            type="checkbox"
            onChange={() => toggleFile(file)}
            checked={selected.includes(file)}
          /> {file}
        </div>
      ))}
      <button onClick={handleGenerate} disabled={selected.length === 0}>
        Generate Test Summaries
      </button>
    </div>
  );
}

export default FilePicker;
