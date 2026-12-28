import { getEncoding } from 'js-tiktoken';
import { inject } from '@vercel/analytics';

// Initialize Vercel Analytics
inject();

const ENCODINGS = [
  { value: 'cl100k_base', label: 'cl100k_base (GPT-4, GPT-3.5-turbo)' },
  { value: 'p50k_base', label: 'p50k_base (Codex)' },
  { value: 'r50k_base', label: 'r50k_base (GPT-3)' },
  { value: 'o200k_base', label: 'o200k_base (GPT-4o)' },
];

const COLORS = [
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
  '#dfe6e9', '#fd79a8', '#a29bfe', '#6c5ce7', '#00b894',
  '#e17055', '#74b9ff', '#55efc4', '#fdcb6e', '#e84393',
];

let encoder = null;
let currentEncoding = 'cl100k_base';

function getColor(index) {
  return COLORS[index % COLORS.length];
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r');
}

function visualize(text) {
  if (!encoder || !text) {
    return { tokens: [], count: 0, chars: 0 };
  }

  const tokens = encoder.encode(text);
  const tokenData = [];

  for (let i = 0; i < tokens.length; i++) {
    const tokenId = tokens[i];
    const tokenText = encoder.decode([tokenId]);
    tokenData.push({
      id: tokenId,
      text: tokenText,
      color: getColor(i),
    });
  }

  return {
    tokens: tokenData,
    count: tokens.length,
    chars: text.length,
  };
}

function renderResults(result) {
  const tokensVisual = result.tokens
    .map(t => `<span class="token" style="background:${t.color}" title="ID: ${t.id}">${escapeHtml(t.text)}</span>`)
    .join('');

  const tokenRows = result.tokens
    .map(t => `
      <div class="token-row">
        <span class="token-id">${t.id}</span>
        <span class="token-text">${escapeHtml(t.text)}</span>
      </div>
    `)
    .join('');

  return `
    <div class="stats">
      <div class="stat">
        <div class="stat-value">${result.count}</div>
        <div class="stat-label">Tokens</div>
      </div>
      <div class="stat">
        <div class="stat-value">${result.chars}</div>
        <div class="stat-label">Characters</div>
      </div>
      <div class="stat">
        <div class="stat-value">${result.chars > 0 ? (result.chars / result.count).toFixed(2) : 0}</div>
        <div class="stat-label">Chars/Token</div>
      </div>
    </div>

    <div class="card tokens-container">
      <h3>Visual Tokens</h3>
      <div class="tokens-visual">${tokensVisual || '<span style="color:#888">No tokens</span>'}</div>

      <h3>Token Details</h3>
      <div class="token-list">${tokenRows || '<div style="color:#888;padding:16px">No tokens</div>'}</div>
    </div>
  `;
}

function updateResults() {
  const text = document.getElementById('text')?.value || '';
  const result = visualize(text);
  document.getElementById('results').innerHTML = renderResults(result);
}

function init() {
  // Render initial layout
  document.getElementById('app').innerHTML = `
    <div class="card">
      <div class="controls">
        <label for="encoding">Encoding</label>
        <select id="encoding">
          ${ENCODINGS.map(e => `<option value="${e.value}">${e.label}</option>`).join('')}
        </select>
      </div>

      <div class="controls">
        <label for="text">Text to tokenize</label>
        <textarea id="text" placeholder="Enter text to visualize tokens...">Hello, world! How are you today?</textarea>
      </div>

      <button id="visualize-btn">Visualize Tokens</button>
    </div>

    <div id="results"></div>
  `;

  // Initialize encoder
  try {
    encoder = getEncoding(currentEncoding);
  } catch (err) {
    document.getElementById('results').innerHTML = `<div class="loading">Error: ${err.message}</div>`;
    return;
  }

  // Attach event listeners
  document.getElementById('visualize-btn').addEventListener('click', updateResults);

  document.getElementById('encoding').addEventListener('change', (e) => {
    currentEncoding = e.target.value;
    encoder = getEncoding(currentEncoding);
  });

  // Initial visualization
  updateResults();
}

init();
