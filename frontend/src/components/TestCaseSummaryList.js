import React from 'react';

function TestCaseSummaryList({ summaries, onGenerateCode }) {
  if (!summaries || summaries.length === 0) return <p>No test summaries available.</p>;

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Test Case Summaries</h3>
      {summaries.map((summary, i) => (
        <div key={i} style={{ border: '1px solid #ccc', marginBottom: 10, padding: 10 }}>
          {summary.text}
          <button style={{ marginLeft: 10 }} onClick={() => onGenerateCode(summary.text)}>
            Generate Code
          </button>
        </div>
      ))}
    </div>
  );
}

export default TestCaseSummaryList;
