import React from 'react';

function TestCodeDisplay({ code }) {
  return (
    <div style={{ marginTop: 20 }}>
      <h3>Generated Test Code</h3>
      <pre style={{ backgroundColor: '#f4f4f4', padding: 10 }}>{code}</pre>
    </div>
  );
}

export default TestCodeDisplay;
