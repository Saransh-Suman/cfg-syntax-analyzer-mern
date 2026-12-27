const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Grammar = require('../models/Grammar');
const ParseHistory = require('../models/ParseHistory');
const presets = require('../data/presets');
const { tokenize } = require('../engine/lexer');
const { parseGrammar, computeFirst, computeFollow, buildLL1Table, analyzeInput } = require('../engine/cfgParser');

// In-memory fallback stores if MongoDB is disconnected
const memoryGrammars = [];
const memoryHistory = [];

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET /api/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok', database: isDbConnected() ? 'mongodb' : 'in-memory-fallback' });
});

// GET /api/presets
router.get('/presets', (req, res) => {
  res.json(presets);
});

// POST /api/cfg/table - compute FIRST, FOLLOW & LL(1) table
router.post('/cfg/table', (req, res) => {
  const { rulesText, startSymbol } = req.body;
  if (!rulesText) return res.status(400).json({ error: 'rulesText is required' });
  const grammar = parseGrammar(rulesText, startSymbol);
  const first = computeFirst(grammar);
  const follow = computeFollow(grammar, first);
  const ll1 = buildLL1Table(grammar, first, follow);
  res.json({ grammar, first, follow, ll1 });
});

// POST /api/analyze - tokenize & LL(1) parse input
router.post('/analyze', async (req, res) => {
  const { rulesText, startSymbol, input, grammarName } = req.body;
  if (!rulesText || typeof input !== 'string') {
    return res.status(400).json({ error: 'rulesText and input string are required' });
  }
  const tokens = tokenize(input);
  const result = analyzeInput(rulesText, startSymbol, tokens);

  const historyItem = {
    grammarName: grammarName || 'Custom Grammar',
    input,
    accepted: result.accepted,
    message: result.message,
    stepsCount: result.steps.length,
    createdAt: new Date()
  };

  try {
    if (isDbConnected()) {
      await ParseHistory.create(historyItem);
    } else {
      memoryHistory.unshift({ _id: String(Date.now()), ...historyItem });
      if (memoryHistory.length > 50) memoryHistory.pop();
    }
  } catch (err) {
    console.warn('Could not save history:', err.message);
  }

  res.json({ tokens, ...result });
});

// GET /api/grammars
router.get('/grammars', async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await Grammar.find().sort({ createdAt: -1 });
      return res.json(list);
    }
    return res.json(memoryGrammars);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/grammars
router.post('/grammars', async (req, res) => {
  const { name, description, startSymbol, rulesText, sampleInput } = req.body;
  if (!name || !rulesText || !startSymbol) {
    return res.status(400).json({ error: 'name, startSymbol, and rulesText are required' });
  }
  try {
    if (isDbConnected()) {
      const doc = await Grammar.create({ name, description, startSymbol, rulesText, sampleInput });
      return res.status(201).json(doc);
    }
    const item = { _id: String(Date.now()), name, description, startSymbol, rulesText, sampleInput, createdAt: new Date() };
    memoryGrammars.unshift(item);
    return res.status(201).json(item);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE /api/grammars/:id
router.delete('/grammars/:id', async (req, res) => {
  try {
    if (isDbConnected()) {
      await Grammar.findByIdAndDelete(req.params.id);
    } else {
      const idx = memoryGrammars.findIndex((g) => g._id === req.params.id);
      if (idx !== -1) memoryGrammars.splice(idx, 1);
    }
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/history
router.get('/history', async (req, res) => {
  try {
    if (isDbConnected()) {
      const list = await ParseHistory.find().sort({ createdAt: -1 }).limit(50);
      return res.json(list);
    }
    return res.json(memoryHistory);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/history
router.delete('/history', async (req, res) => {
  try {
    if (isDbConnected()) {
      await ParseHistory.deleteMany({});
    } else {
      memoryHistory.length = 0;
    }
    res.json({ cleared: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
