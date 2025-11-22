// JobRecommendations component
import React from 'react';
import { Briefcase, CheckCircle, XCircle } from 'lucide-react';

const JobRecommendations = ({ jobMatches }) => {
  const getScoreColor = (score) => {
    if (score >= 70) return 'bg-green-500';
    if (score >= 50) return 'bg-blue-500';
    if (score >= 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-blue-500" />
          Recommended Job Roles
        </h2>

        <div className="space-y-4">
          {jobMatches.map((job, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {job.jobTitle}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {job.category} • {job.experienceRequired}
                  </p>
                </div>

                {/* Match Score */}
                <div className="text-center">
                  <div className={`text-2xl font-bold text-white px-4 py-2 rounded-lg ${getScoreColor(job.score)}`}>
                    {job.score}%
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Match</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                  className={`h-2 rounded-full ${getScoreColor(job.score)}`}
                  style={{ width: `${job.score}%` }}
                ></div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Matched Skills */}
                <div>
                  <h4 className="text-sm font-semibold text-green-700 mb-2 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Matched Skills ({job.matchedSkills.length})
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {job.matchedSkills.slice(0, 6).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.matchedSkills.length > 6 && (
                      <span className="px-2 py-1 text-green-700 text-xs">
                        +{job.matchedSkills.length - 6} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Missing Skills */}
                <div>
                  <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-1">
                    <XCircle className="w-4 h-4" />
                    Skills to Learn ({job.missingSkills.length})
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {job.missingSkills.slice(0, 6).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.missingSkills.length > 6 && (
                      <span className="px-2 py-1 text-red-700 text-xs">
                        +{job.missingSkills.length - 6} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JobRecommendations;