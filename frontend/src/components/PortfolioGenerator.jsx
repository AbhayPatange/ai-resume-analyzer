// PortfolioGenerator component
import React from 'react';
import { Download, Eye } from 'lucide-react';

const PortfolioGenerator = ({ data }) => {
  const { candidateName, email, phone, skills, sections, jobMatches } = data;

  const generateHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${candidateName} - Portfolio</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; background: #f4f4f4; }
        .container { max-width: 800px; margin: 20px auto; background: white; padding: 40px; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #1e40af; font-size: 32px; margin-bottom: 10px; }
        .contact { color: #666; font-size: 14px; }
        .section { margin-bottom: 25px; }
        .section-title { color: #1e40af; font-size: 20px; border-bottom: 2px solid #93c5fd; padding-bottom: 5px; margin-bottom: 15px; }
        .skills { display: flex; flex-wrap: wrap; gap: 8px; }
        .skill-tag { background: #dbeafe; color: #1e40af; padding: 5px 12px; border-radius: 15px; font-size: 13px; }
        .job-match { background: #f0fdf4; border-left: 4px solid #22c55e; padding: 10px; margin-bottom: 10px; }
        .job-match h3 { color: #166534; margin-bottom: 5px; }
        .score { color: #22c55e; font-weight: bold; font-size: 18px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${candidateName}</h1>
            <div class="contact">
                ${email ? `📧 ${email}` : ''} ${phone ? `| 📱 ${phone}` : ''}
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">💼 Skills</h2>
            <div class="skills">
                ${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>

        <div class="section">
            <h2 class="section-title">🎯 Top Job Matches</h2>
            ${jobMatches.slice(0, 3).map(job => `
                <div class="job-match">
                    <h3>${job.jobTitle}</h3>
                    <p>Match Score: <span class="score">${job.score}%</span></p>
                    <p style="font-size: 13px; color: #666;">${job.matchedSkills.slice(0, 5).join(', ')}</p>
                </div>
            `).join('')}
        </div>

        ${sections.experience ? `
        <div class="section">
            <h2 class="section-title">💼 Experience</h2>
            <p>${sections.experience.substring(0, 300)}...</p>
        </div>
        ` : ''}

        ${sections.education ? `
        <div class="section">
            <h2 class="section-title">🎓 Education</h2>
            <p>${sections.education}</p>
        </div>
        ` : ''}

        ${sections.projects ? `
        <div class="section">
            <h2 class="section-title">🚀 Projects</h2>
            <p>${sections.projects.substring(0, 300)}...</p>
        </div>
        ` : ''}
    </div>
</body>
</html>
    `;
  };

  const handleDownload = () => {
    const htmlContent = generateHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${candidateName.replace(/\s+/g, '_')}_Portfolio.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePreview = () => {
    const htmlContent = generateHTML();
    const newWindow = window.open();
    newWindow.document.write(htmlContent);
    newWindow.document.close();
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          📄 Generate Portfolio
        </h2>
        <p className="text-gray-600 mb-6">
          Create a one-page HTML portfolio based on your resume analysis
        </p>

        <div className="flex gap-4">
          <button
            onClick={handlePreview}
            className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Eye className="w-5 h-5" />
            Preview Portfolio
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Download className="w-5 h-5" />
            Download HTML
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Portfolio Includes:</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>✓ Contact Information</li>
            <li>✓ Skills Summary</li>
            <li>✓ Top 3 Job Matches</li>
            <li>✓ Experience Highlights</li>
            <li>✓ Education Details</li>
            <li>✓ Project Showcase</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PortfolioGenerator;