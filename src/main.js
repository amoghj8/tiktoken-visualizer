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
let currentMode = 'encode';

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

function encodeText(text) {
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

function decodeTokens(input) {
  if (!encoder || !input.trim()) {
    return { text: '', tokens: [], error: null };
  }

  try {
    // Parse comma or space separated token IDs
    const tokenIds = input
      .split(/[\s,]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0)
      .map(s => {
        const num = parseInt(s, 10);
        if (isNaN(num)) throw new Error(`Invalid token ID: "${s}"`);
        return num;
      });

    const tokenData = tokenIds.map((id, i) => {
      try {
        const text = encoder.decode([id]);
        return { id, text, color: getColor(i), error: null };
      } catch {
        return { id, text: '???', color: '#666', error: 'Invalid token' };
      }
    });

    const fullText = encoder.decode(tokenIds);

    return {
      text: fullText,
      tokens: tokenData,
      count: tokenIds.length,
      error: null,
    };
  } catch (err) {
    return { text: '', tokens: [], count: 0, error: err.message };
  }
}

function renderEncodeResults(result) {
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

function renderDecodeResults(result) {
  if (result.error) {
    return `<div class="card error-card"><span class="error-icon">!</span> ${escapeHtml(result.error)}</div>`;
  }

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
        <div class="stat-value">${result.text.length}</div>
        <div class="stat-label">Characters</div>
      </div>
    </div>

    <div class="card decoded-text-card">
      <h3>Decoded Text</h3>
      <div class="decoded-text">${escapeHtml(result.text) || '<span style="color:#888">No output</span>'}</div>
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
  if (currentMode === 'encode') {
    const text = document.getElementById('encode-input')?.value || '';
    const result = encodeText(text);
    document.getElementById('results').innerHTML = renderEncodeResults(result);
  } else {
    const input = document.getElementById('decode-input')?.value || '';
    const result = decodeTokens(input);
    document.getElementById('results').innerHTML = renderDecodeResults(result);
  }
}

function switchMode(mode) {
  currentMode = mode;
  renderApp();
}

function renderApp() {
  const encodeActive = currentMode === 'encode';

  document.getElementById('app').innerHTML = `
    <div class="card">
      <div class="tabs">
        <button class="tab ${encodeActive ? 'active' : ''}" data-mode="encode">Encode</button>
        <button class="tab ${!encodeActive ? 'active' : ''}" data-mode="decode">Decode</button>
      </div>

      <div class="controls">
        <label for="encoding">Encoding</label>
        <select id="encoding">
          ${ENCODINGS.map(e => `<option value="${e.value}" ${e.value === currentEncoding ? 'selected' : ''}>${e.label}</option>`).join('')}
        </select>
      </div>

      ${encodeActive ? `
        <div class="controls">
          <label for="encode-input">Text to tokenize</label>
          <textarea id="encode-input" placeholder="Enter text to visualize tokens...">Hello, world! How are you today?</textarea>
        </div>
        <button id="action-btn">Encode Text</button>
      ` : `
        <div class="controls">
          <label for="decode-input">Token IDs (comma or space separated)</label>
          <textarea id="decode-input" placeholder="Enter token IDs, e.g.: 15496, 11, 995">15496, 11, 995</textarea>
        </div>
        <button id="action-btn">Decode Tokens</button>
      `}
    </div>

    <div id="results"></div>
  `;

  attachListeners();
  updateResults();
}

function attachListeners() {
  // Tab switching
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      switchMode(e.target.dataset.mode);
    });
  });

  // Action button
  document.getElementById('action-btn')?.addEventListener('click', updateResults);

  // Encoding change
  document.getElementById('encoding')?.addEventListener('change', (e) => {
    currentEncoding = e.target.value;
    encoder = getEncoding(currentEncoding);
    updateResults();
  });
}

function init() {
  try {
    encoder = getEncoding(currentEncoding);
    renderApp();
  } catch (err) {
    document.getElementById('app').innerHTML = `<div class="loading">Error: ${err.message}</div>`;
  }
}

init();
