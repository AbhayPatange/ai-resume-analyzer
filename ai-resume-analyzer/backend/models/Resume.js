// Resume.js - MongoDB schema for resumes
const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  extractedText: {
    type: String,
    required: true
  },
  candidateName: String,
  email: String,
  phone: String,
  skills: [String],
  experience: String,
  education: String,
  projects: String,
  analysisResults: {
    recommendedJobs: [{
      jobTitle: String,
      score: Number,
      matchedSkills: [String],
      missingSkills: [String]
    }],
    overallScore: Number,
    strengthAreas: [String],
    improvementAreas: [String]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Resume', resumeSchema);