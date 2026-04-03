require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const mediaRoutes = require('./routes/media');

const app = express();

app.use(express.json());
app.use(cors());

// ✅ IMPORTANT: serve uploaded images
app.use('/uploads', express.static('uploads'));

mongoose.connect('mongodb://127.0.0.1:27017/sportsDB')
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.use('/api/auth', authRoutes);
app.use('/api/media', mediaRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));