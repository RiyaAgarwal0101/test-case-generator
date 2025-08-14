const axios = require('axios');
const { Octokit } = require("@octokit/rest");

const GITHUB_API = "https://api.github.com";


async function listFiles(owner, repo) {
  try {
    const res = await axios.get(`${GITHUB_API}/repos/${owner}/${repo}/git/trees/main?recursive=1`, {
      headers: { Authorization: `token ${process.env.GITHUB_TOKEN}` }
    });

    return res.data.tree
      .filter(item => item.type === 'blob')
      .map(file => file.path);
  } catch (err) {
    console.error('❌ GitHub API error:', err.response?.data || err.message);
    throw new Error('Failed to list files from GitHub');
  }
}


async function createPR(owner, repo, branch, files) {
  const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

  const base = 'main'; 
  const { data: latestCommit } = await octokit.repos.getBranch({ owner, repo, branch: base });
  const baseSha = latestCommit.commit.sha;
  const newBranch = `${branch}-${Date.now()}`;

  await octokit.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${newBranch}`,
    sha: baseSha
  });

  for (const file of files) {
    const contentEncoded = Buffer.from(file.content).toString('base64');

    await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path: file.path,
      message: `Add generated test: ${file.path}`,
      content: contentEncoded,
      branch: newBranch
    });
  }

  const { data: pr } = await octokit.pulls.create({
    owner,
    repo,
    title: "🤖 Add AI-generated test case(s)",
    head: newBranch,
    base: base,
    body: "This PR adds AI-generated test case(s) to the repository."
  });

  return { url: pr.html_url };
}

module.exports = { listFiles, createPR };
