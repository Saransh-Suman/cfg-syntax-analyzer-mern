const mongoose = require('mongoose');

const parseHistorySchema = new mongoose.Schema({
  grammarName: { type: String, default: 'Custom Grammar' },
  input: { type: String, required: true },
  accepted: { type: Boolean, required: true },
  message: { type: String, default: '' },
  stepsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ParseHistory', parseHistorySchema);
