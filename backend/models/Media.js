const mongoose = require('mongoose');

const MediaSchema = new mongoose.Schema({
  filename: String,
  result: String,
  confidence: Number,
  uploadedBy: String
});

module.exports = mongoose.model("Media", MediaSchema);