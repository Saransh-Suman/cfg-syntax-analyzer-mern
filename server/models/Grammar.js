const mongoose = require('mongoose');

const grammarSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  startSymbol: { type: String, required: true },
  rulesText: { type: String, required: true },
  sampleInput: { type: String, default: '' },
  isPreset: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Grammar', grammarSchema);
