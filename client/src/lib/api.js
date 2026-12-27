import { tokenize } from './lexer';
import { analyzeInput } from './cfgParser';
import { presets } from './presets';

const HISTORY_KEY = 'cfg_analyzer_history_v1';
const GRAMMARS_KEY = 'cfg_analyzer_grammars_v1';
const FORCE_STATIC = import.meta.env.VITE_STATIC_MODE === 'true';

let useBrowserFallback = FORCE_STATIC;

function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  if (!res.ok || !contentType.includes('application/json')) {
    throw new Error(`API unavailable (${res.status})`);
  }
  return res.json();
}

export async function getHealth() {
  if (useBrowserFallback) return { status: 'ok', database: 'browser' };
  try {
    return await fetchJson('/api/health');
  } catch {
    useBrowserFallback = true;
    return { status: 'ok', database: 'browser' };
  }
}

export async function getPresets() {
  if (useBrowserFallback) return presets;
  try {
    return await fetchJson('/api/presets');
  } catch {
    useBrowserFallback = true;
    return presets;
  }
}

export async function analyzeSyntax(payload) {
  if (!useBrowserFallback) {
    try {
      return await fetchJson('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch {
      useBrowserFallback = true;
    }
  }

  const tokens = tokenize(payload.input);
  const result = analyzeInput(payload.rulesText, payload.startSymbol, tokens);

  const history = readStorage(HISTORY_KEY);
  history.unshift({
    _id: String(Date.now()),
    grammarName: payload.grammarName || 'Custom Grammar',
    input: payload.input,
    accepted: result.accepted,
    message: result.message,
    stepsCount: result.steps.length,
    createdAt: new Date().toISOString()
  });
  writeStorage(HISTORY_KEY, history.slice(0, 50));

  return { tokens, ...result };
}

export async function getHistory() {
  if (!useBrowserFallback) {
    try {
      return await fetchJson('/api/history');
    } catch {
      useBrowserFallback = true;
    }
  }
  return readStorage(HISTORY_KEY);
}

export async function clearAllHistory() {
  if (!useBrowserFallback) {
    try {
      await fetchJson('/api/history', { method: 'DELETE' });
      return;
    } catch {
      useBrowserFallback = true;
    }
  }
  writeStorage(HISTORY_KEY, []);
}

export async function getSavedGrammars() {
  if (!useBrowserFallback) {
    try {
      return await fetchJson('/api/grammars');
    } catch {
      useBrowserFallback = true;
    }
  }
  return readStorage(GRAMMARS_KEY);
}

export async function saveGrammar(payload) {
  if (!useBrowserFallback) {
    try {
      return await fetchJson('/api/grammars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch {
      useBrowserFallback = true;
    }
  }

  const grammars = readStorage(GRAMMARS_KEY);
  const item = {
    _id: String(Date.now()),
    ...payload,
    createdAt: new Date().toISOString()
  };
  grammars.unshift(item);
  writeStorage(GRAMMARS_KEY, grammars);
  return item;
}
