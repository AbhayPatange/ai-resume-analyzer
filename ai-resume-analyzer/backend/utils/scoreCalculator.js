// scoreCalculator.js - ATS score calculation
/**
 * Calculate overall ATS score for resume
 */
function calculateATSScore(resumeData, jobMatches) {
  let totalScore = 0;
  let factors = [];

  // Factor 1: Skills Match (40% weight)
  const topJobScore = jobMatches[0]?.score || 0;
  const skillScore = (topJobScore / 100) * 40;
  totalScore += skillScore;
  factors.push({
    name: 'Skills Match',
    score: Math.round(skillScore),
    weight: '40%',
    status: skillScore >= 25 ? 'good' : 'needs improvement'
  });

  // Factor 2: Contact Information (10% weight)
  let contactScore = 0;
  if (resumeData.email) contactScore += 5;
  if (resumeData.phone) contactScore += 5;
  totalScore += contactScore;
  factors.push({
    name: 'Contact Information',
    score: contactScore,
    weight: '10%',
    status: contactScore >= 8 ? 'good' : 'needs improvement'
  });

  // Factor 3: Experience Section (20% weight)
  const experienceText = resumeData.sections?.experience || '';
  let experienceScore = 0;
  if (experienceText.length > 100) experienceScore = 20;
  else if (experienceText.length > 50) experienceScore = 15;
  else if (experienceText.length > 0) experienceScore = 10;
  totalScore += experienceScore;
  factors.push({
    name: 'Experience Details',
    score: experienceScore,
    weight: '20%',
    status: experienceScore >= 15 ? 'good' : 'needs improvement'
  });

  // Factor 4: Education Section (15% weight)
  const educationText = resumeData.sections?.education || '';
  let educationScore = 0;
  if (educationText.length > 50) educationScore = 15;
  else if (educationText.length > 20) educationScore = 10;
  else if (educationText.length > 0) educationScore = 5;
  totalScore += educationScore;
  factors.push({
    name: 'Education Details',
    score: educationScore,
    weight: '15%',
    status: educationScore >= 10 ? 'good' : 'needs improvement'
  });

  // Factor 5: Projects Section (15% weight)
  const projectsText = resumeData.sections?.projects || '';
  let projectScore = 0;
  if (projectsText.length > 100) projectScore = 15;
  else if (projectsText.length > 50) projectScore = 10;
  else if (projectsText.length > 0) projectScore = 5;
  totalScore += projectScore;
  factors.push({
    name: 'Projects/Achievements',
    score: projectScore,
    weight: '15%',
    status: projectScore >= 10 ? 'good' : 'needs improvement'
  });

  return {
    overallScore: Math.round(totalScore),
    factors: factors,
    rating: getRating(totalScore)
  };
}

/**
 * Get rating based on score
 */
function getRating(score) {
  if (score >= 80) return { text: 'Excellent', color: 'green' };
  if (score >= 60) return { text: 'Good', color: 'blue' };
  if (score >= 40) return { text: 'Average', color: 'orange' };
  return { text: 'Needs Improvement', color: 'red' };
}

/**
 * Identify strength and improvement areas
 */
function identifyAreas(atsScore, jobMatches) {
  const strengthAreas = [];
  const improvementAreas = [];

  atsScore.factors.forEach(factor => {
    if (factor.status === 'good') {
      strengthAreas.push(factor.name);
    } else {
      improvementAreas.push(factor.name);
    }
  });

  // Check top job match
  if (jobMatches[0]?.score >= 70) {
    strengthAreas.push(`Strong match for ${jobMatches[0].jobTitle}`);
  }

  return { strengthAreas, improvementAreas };
}

module.exports = {
  calculateATSScore,
  identifyAreas
};