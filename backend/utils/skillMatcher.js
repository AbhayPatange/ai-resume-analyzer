const fs = require('fs');
const path = require('path');

// Load job templates
let jobTemplates = {};

try {
  const templatePath = path.join(__dirname, '../data/jobTemplates.json');
  const templateData = fs.readFileSync(templatePath, 'utf8');
  jobTemplates = JSON.parse(templateData);
  console.log('✅ Job templates loaded successfully');
} catch (error) {
  console.error('❌ Error loading job templates:', error.message);
  jobTemplates = {
    "Software Developer": {
      "skills": ["python", "java", "javascript", "react", "node.js"],
      "category": "Development"
    }
  };
}

/**
 * Extract skills from text using keyword matching
 */
function extractSkills(text) {
  const textLower = text.toLowerCase();
  const allSkills = new Set();
  
  // Get all unique skills from job templates
  if (jobTemplates && typeof jobTemplates === 'object') {
    Object.values(jobTemplates).forEach(job => {
      if (job && job.skills && Array.isArray(job.skills)) {
        job.skills.forEach(skill => {
          if (skill) {
            allSkills.add(skill.toLowerCase());
          }
        });
      }
    });
  }
  
  // Find matching skills in the text
  const foundSkills = Array.from(allSkills).filter(skill => {
    // Match whole word or with special characters
    const regex = new RegExp(`\\b${skill}\\b|${skill.replace(/\s+/g, '[-\\s]')}`, 'i');
    return regex.test(textLower);
  });
  
  return foundSkills;
}

/**
 * Match resume skills with job roles
 */
function matchJobRoles(resumeSkills) {
  const results = [];
  
  if (!jobTemplates || typeof jobTemplates !== 'object') {
    return results;
  }
  
  Object.entries(jobTemplates).forEach(([jobTitle, jobData]) => {
    if (!jobData || !jobData.skills || !Array.isArray(jobData.skills)) {
      return;
    }
    
    const requiredSkills = jobData.skills.map(s => s.toLowerCase());
    const resumeSkillsLower = resumeSkills.map(s => s.toLowerCase());
    
    // Find matched and missing skills
    const matchedSkills = requiredSkills.filter(skill => 
      resumeSkillsLower.includes(skill)
    );
    
    const missingSkills = requiredSkills.filter(skill => 
      !resumeSkillsLower.includes(skill)
    );
    
    // Calculate match percentage
    const score = requiredSkills.length > 0 
      ? (matchedSkills.length / requiredSkills.length) * 100 
      : 0;
    
    results.push({
      jobTitle,
      score: Math.round(score),
      matchedSkills,
      missingSkills,
      category: jobData.category || 'General',
      experienceRequired: jobData.experienceRequired || 'Not specified'
    });
  });
  
  // Sort by score (descending)
  results.sort((a, b) => b.score - a.score);
  
  return results;
}

/**
 * Generate improvement suggestions
 */
function generateSuggestions(jobMatches, resumeSkills) {
  const suggestions = [];
  
  if (!jobMatches || jobMatches.length === 0) {
    suggestions.push({
      type: 'general',
      priority: 'high',
      message: 'Add more technical skills to your resume'
    });
    return suggestions;
  }
  
  const topJob = jobMatches[0];
  
  // Skill gaps
  if (topJob.missingSkills && topJob.missingSkills.length > 0) {
    suggestions.push({
      type: 'skills',
      priority: 'high',
      message: `Add these in-demand skills: ${topJob.missingSkills.slice(0, 5).join(', ')}`,
      skills: topJob.missingSkills.slice(0, 5)
    });
  }
  
  // General improvements
  suggestions.push({
    type: 'format',
    priority: 'medium',
    message: 'Ensure your resume has clear sections: Skills, Experience, Education, Projects'
  });
  
  suggestions.push({
    type: 'keywords',
    priority: 'medium',
    message: 'Use action verbs like "Developed", "Implemented", "Designed" in experience section'
  });
  
  // If score is low
  if (topJob.score < 50) {
    suggestions.push({
      type: 'learning',
      priority: 'high',
      message: 'Consider taking courses or projects in your target role to build relevant skills'
    });
  }
  
  return suggestions;
}

module.exports = {
  extractSkills,
  matchJobRoles,
  generateSuggestions
};