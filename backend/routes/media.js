const axios = require("axios");
const router = require('express').Router();
const Media = require('../models/Media');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch'); // ✅ IMPORTANT

// Ensure uploads folder exists
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "video/mp4",
      "video/mkv",
      "video/webm"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only images and videos allowed"));
    }
  }
});

// Fake AI Detection Logic
async function detectFake(filename) {
  try {
    const res = await axios.get("https://api.sightengine.com/1.0/check.json", {
      params: {
        url: `https://YOUR_DEPLOYED_URL/uploads/${filename}`,
        models: "deepfake",
        api_key: process.env.SIGHTENGINE_API_KEY
      }
    });

    return {
      result: res.data.type?.deepfake > 0.5 ? "Fake" : "Real",
      confidence: (res.data.type?.deepfake * 100).toFixed(2)
    };

  } catch (err) {
    console.error(err);
    return { result: "Unknown", confidence: 0 };
  }
}
// 📤 Upload media
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const userId = req.headers.userid;

    if (!userId) {
      return res.status(400).json({ message: "User ID missing" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const detection = await detectFake(req.file.filename);

    const media = new Media({
      filename: req.file.filename,
      result: detection.result,
      confidence: detection.confidence,
      uploadedBy: userId
    });

    await media.save();

    res.json(media);

  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ message: "Upload failed" });
  }
});

// 📥 Get user-specific uploads
router.get('/', async (req, res) => {
  try {
    const userId = req.headers.userid;

    if (!userId) {
      return res.status(400).json({ message: "User ID missing" });
    }

    const data = await Media.find({ uploadedBy: userId });

    res.json(data);

  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ message: "Error fetching data" });
  }
});

// 🏏 LIVE MATCHES (SECURE API)
router.get('/live', async (req, res) => {
  try {
    const API_KEY = process.env.CRIC_API_KEY; // 🔐 paste your key here

    const response = await fetch(`https://api.cricapi.com/v1/currentMatches?apikey=${API_KEY}`);
    const data = await response.json();

    res.json(data);

  } catch (err) {
    console.error("Live API Error:", err);
    res.status(500).json({ message: "Error fetching live data" });
  }
});
router.delete('/delete/:id', async (req, res) => {
  try {
    await Media.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});
module.exports = router;