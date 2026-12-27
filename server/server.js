require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cfg_syntax_analyzer';

app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 2500 })
  .then(() => {
    console.log('✅ Connected to MongoDB:', MONGO_URI);
  })
  .catch((err) => {
    console.warn('⚠️  MongoDB not available locally. Running with in-memory fallback store.');
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`🚀 CFG Syntax Analyzer API running at http://localhost:${PORT}`);
    });
  });
