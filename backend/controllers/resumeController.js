const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const { extractSkills, matchJobRoles, generateSuggestions } = require('../utils/skillMatcher');
const { calculateATSScore, identifyAreas } = require('../utils/scoreCalculator');

/**
 * Analyze uploaded resume
 */
const analyzeResume = async (req, res) => {
  const filePath = req.file?.path;
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileName = req.file.originalname;

    console.log('📄 Processing file:', fileName);

    // Step 1: Extract text using Python script
    const extractedData = await extractTextFromFile(filePath);

    if (extractedData.error) {
      return res.status(500).json({ error: extractedData.error });
    }

    console.log('✅ Text extracted successfully');

    // Step 2: Extract skills from resume
    const resumeSkills = extractSkills(extractedData.text);
    console.log('✅ Skills extracted:', resumeSkills.length);

    // Step 3: Match with job roles
    const jobMatches = matchJobRoles(resumeSkills);
    console.log('✅ Job matching completed');

    // Step 4: Calculate ATS score
    const resumeData = {
      email: extractedData.email,
      phone: extractedData.phone,
      sections: extractedData.sections
    };
    const atsScore = calculateATSScore(resumeData, jobMatches);
    console.log('✅ ATS score calculated:', atsScore.overallScore);

    // Step 5: Generate suggestions
    const suggestions = generateSuggestions(jobMatches, resumeSkills);

    // Step 6: Identify areas
    const { strengthAreas, improvementAreas } = identifyAreas(atsScore, jobMatches);

    // Step 7: Save to database
    const resumeRecord = new Resume({
      fileName,
      extractedText: extractedData.text,
      candidateName: extractedData.name || extractCandidateName(extractedData.text),
      email: extractedData.email,
      phone: extractedData.phone,
      skills: resumeSkills,
      experience: extractedData.sections.experience,
      education: extractedData.sections.education,
      projects: extractedData.sections.projects,
      analysisResults: {
        recommendedJobs: jobMatches.slice(0, 5),
        overallScore: atsScore.overallScore,
        strengthAreas,
        improvementAreas
      }
    });

    await resumeRecord.save();
    console.log('✅ Resume saved to database');

    // Step 9: Send response
    res.json({
      success: true,
      data: {
        fileName,
        candidateName: resumeRecord.candidateName,
        email: extractedData.email,
        phone: extractedData.phone,
        skills: resumeSkills,
        jobMatches: jobMatches.slice(0, 5),
        atsScore,
        suggestions,
        strengthAreas,
        improvementAreas,
        sections: extractedData.sections,
        resumeId: resumeRecord._id
      }
    });

  } catch (error) {
    console.error('❌ Error analyzing resume:', error);
    res.status(500).json({ 
      error: 'Failed to analyze resume',
      details: error.message 
    });
  } finally {
    if (filePath) {
      try { await fs.promises.unlink(filePath); }
      catch (error) { if (error.code !== 'ENOENT') console.error('Failed to remove upload:', error.message); }
    }
  }
};

/**
 * Extract text from file using Python script
 */
function extractTextFromFile(filePath) {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, '../utils/textExtractor.py');
    const venvPython = path.join(__dirname, '../.venv/bin/python');
    const python = spawn(process.env.PYTHON_COMMAND || (fs.existsSync(venvPython) ? venvPython : 'python3'), [pythonScript, filePath]);

    let dataString = '';
    let errorString = '';

    python.stdout.on('data', (data) => {
      dataString += data.toString();
    });

    python.stderr.on('data', (data) => {
      errorString += data.toString();
    });

    python.on('error', (error) => reject(new Error(`Could not start text extractor: ${error.message}`)));

    python.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Python script error: ${errorString || `exit code ${code}`}`));
      } else {
        try {
          const result = JSON.parse(dataString);
          resolve(result);
        } catch (e) {
          reject(new Error('Failed to parse extraction result'));
        }
      }
    });
  });
}

/**
 * Extract candidate name from text
 */
function extractCandidateName(text) {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i].trim();
    const words = line.split(/\s+/);
    
    if (words.length >= 2 && words.length <= 4) {
      const isName = words.every(word => 
        /^[A-Z][a-z]+$/.test(word) || /^[A-Z]\.$/.test(word)
      );
      if (isName) return line;
    }
  }
  
  return 'Unknown';
}

/**
 * Get all resumes from database
 */
const getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find()
      .sort({ uploadDate: -1 })
      .select('fileName candidateName email uploadDate analysisResults.overallScore');
    
    res.json({ success: true, data: resumes });
  } catch (error) {
    console.error('Error fetching resumes:', error);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
};

/**
 * Get single resume by ID
 */
const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    res.json({ success: true, data: resume });
  } catch (error) {
    console.error('Error fetching resume:', error);
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
};

// Export all functions
module.exports = {
  analyzeResume,
  getAllResumes,
  getResumeById
};
