import React, { useState } from 'react';
import FilePicker from './components/FilePicker';
import TestCaseSummaryList from './components/TestCaseSummaryList';
import TestCodeDisplay from './components/TestCodeDisplay';
import PRButton from './components/PRButton';
import axios from 'axios';

function App() {

  const [summaries, setSummaries] = useState([]);
  const [testCode, setTestCode] = useState('');
  const [selectedSummary, setSelectedSummary] = useState('');
//   new
  const owner = "RiyaAgarwal0101";  
  const repo = "dsa";               
  const branch = "ai-tests";        

  const generateSummaries = async (selectedFiles) => {
    try {
      const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/tests/summaries`, {
        files: selectedFiles
      });
      setSummaries(res.data);
      setTestCode('');
      setSelectedSummary('');
    } catch (error) {
      console.error("❌ Error generating summaries:", error);
      alert("Failed to generate test summaries.");
    }
  };

  const generateCode = async (summary) => {
    try {
      const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/tests/code`, { summary });
      setTestCode(res.data.code);
      setSelectedSummary(summary);
    } catch (error) {
      console.error("❌ Error generating code:", error);
      alert("Failed to generate test code.");
    }
  };

  return (
    <div style={{ backgroundColor: "#defaf5ff", minHeight: "100vh", padding: "20px" }}> 
   



      <h1>🤖 AI Test Case Generator</h1>

      <FilePicker
        owner={owner}
        repo={repo}
        onGenerate={generateSummaries}
      />

      {summaries.length > 0 && (
        <TestCaseSummaryList summaries={summaries} onGenerateCode={generateCode} />
      )}

      {testCode && (
        <>
          <TestCodeDisplay code={testCode} />
          <PRButton
            owner={owner}
            repo={repo}
            branch={branch}
            filePath={`tests/${selectedSummary.replace(/\s+/g, '_')}.java`}  // Safe file name
            testCode={testCode}
          />
        </>
      )}
    </div>
  );
}

export default App;
