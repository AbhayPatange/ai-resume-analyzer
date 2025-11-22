// SkillGapReport component
import React from 'react';
import { Lightbulb, AlertCircle } from 'lucide-react';

const SkillGapReport = ({ suggestions }) => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-yellow-500" />
          Improvement Suggestions
        </h2>

        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 ${getPriorityColor(suggestion.priority)}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  {getPriorityIcon(suggestion.priority)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      {suggestion.type}
                    </span>
                    <span className="text-xs px-2 py-0.5 bg-white rounded-full">
                      {suggestion.priority} priority
                    </span>
                  </div>
                  <p className="text-sm font-medium">
                    {suggestion.message}
                  </p>
                  {suggestion.skills && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {suggestion.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-white rounded text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Tips */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Quick Tips</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Add projects showcasing the missing skills</li>
            <li>• Use action verbs like "Developed", "Implemented", "Designed"</li>
            <li>• Quantify achievements with numbers and metrics</li>
            <li>• Keep your resume to 1-2 pages maximum</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SkillGapReport;