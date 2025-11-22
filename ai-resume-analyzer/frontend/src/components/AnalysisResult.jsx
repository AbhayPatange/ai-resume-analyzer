// AnalysisResult component
import React from 'react';
import { Award, TrendingUp, TrendingDown, Mail, Phone, User } from 'lucide-react';

const AnalysisResult = ({ data }) => {
  const { atsScore, candidateName, email, phone, skills, strengthAreas, improvementAreas } = data;

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-blue-100';
    if (score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <User className="w-6 h-6" />
              {candidateName}
            </h2>
            <div className="flex gap-4 mt-2 text-sm text-gray-600">
              {email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {email}
                </span>
              )}
              {phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  {phone}
                </span>
              )}
            </div>
          </div>

          {/* Overall Score */}
          <div className={`text-center p-6 rounded-lg ${getScoreBg(atsScore.overallScore)}`}>
            <div className={`text-4xl font-bold ${getScoreColor(atsScore.overallScore)}`}>
              {atsScore.overallScore}
            </div>
            <div className="text-sm text-gray-600 mt-1">ATS Score</div>
            <div className={`text-xs font-semibold mt-1 ${getScoreColor(atsScore.overallScore)}`}>
              {atsScore.rating.text}
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="border-t pt-4">
          <h3 className="font-semibold text-gray-700 mb-3">Score Breakdown</h3>
          <div className="space-y-2">
            {atsScore.factors.map((factor, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">{factor.name}</span>
                  <span className="text-xs text-gray-400">({factor.weight})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        factor.status === 'good' ? 'bg-green-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${(factor.score / 40) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-8">
                    {factor.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-500" />
          Identified Skills ({skills.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Strength & Improvement Areas */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Strengths
          </h3>
          <ul className="space-y-2">
            {strengthAreas.map((area, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-green-500 mt-1">✓</span>
                <span className="text-gray-700">{area}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-orange-500" />
            Areas to Improve
          </h3>
          <ul className="space-y-2">
            {improvementAreas.map((area, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-orange-500 mt-1">!</span>
                <span className="text-gray-700">{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;