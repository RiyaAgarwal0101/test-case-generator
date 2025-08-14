
import React, { useState } from 'react';
import axios from 'axios';

function PRButton({ owner, repo, branch, filePath, testCode }) {
  const [status, setStatus] = useState('');

  const handleCreatePR = async () => {
    setStatus('Creating PR...');

    try {
      const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/pr`, {
        owner,
        repo,
        branch,
        files: [
          {
            path: filePath,
            content: testCode
          }
        ]
      });

      setStatus(`✅ PR created: ${response.data.url}`);
    } catch (err) {
      console.error(err);
      setStatus('❌ Failed to create PR');
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <button onClick={handleCreatePR}>Create GitHub PR with Test</button>
      <p>{status}</p>
    </div>
  );
}

export default PRButton;
