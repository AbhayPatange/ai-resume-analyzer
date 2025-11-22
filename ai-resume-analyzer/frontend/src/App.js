// App.js - main app component
import React, { useState } from 'react';
import { FileText, BarChart3, Briefcase, Award, Download } from 'lucide-react';
import FileUpload from './components/FileUpload';
import AnalysisResult from './components/AnalysisResult';
import JobRecommendations from './components/JobRecommendations';
import SkillGapReport from './components/SkillGapReport';
import PortfolioGenerator from './components/PortfolioGenerator';
import { analyzeResume } from './services/api';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const handleFileSelect = async (file) => {
    setSelectedFile(file);
    setError('');
    setAnalysisData(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await analyzeResume(selectedFile);
      
      if (response.success) {
        setAnalysisData(response.data);
        setActiveTab('overview');
      } else {
        setError(response.error || 'Analysis failed');
      }
    } catch (err) {
      setError(err.error || 'Failed to analyze resume. Please try again.');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setAnalysisData(null);
    setError('');
    setActiveTab('overview');
  };

  const renderTabContent = () => {
    if (!analysisData) return null;

    switch (activeTab) {
      case 'overview':
        return <AnalysisResult data={analysisData} />;
      case 'jobs':
        return <JobRecommendations jobMatches={analysisData.jobMatches} />;
      case 'suggestions':
        return <SkillGapReport suggestions={analysisData.suggestions} />;
      case 'portfolio':
        return <PortfolioGenerator data={analysisData} />;
      default:
        return <AnalysisResult data={analysisData} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  AI Resume Analyzer
                </h1>
                <p className="text-sm text-gray-600">
                  Get ATS-ready with AI-powered insights
                </p>
              </div>
            </div>
            {analysisData && (
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Analyze New Resume
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!analysisData ? (
          /* Upload Section */
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                Upload Your Resume
              </h2>
              <p className="text-gray-600">
                Get instant feedback on your resume and discover matching job opportunities
              </p>
            </div>

            <FileUpload 
              onFileSelect={handleFileSelect} 
              isLoading={isLoading}
            />

            {selectedFile && !isLoading && (
              <div className="mt-6 text-center">
                <button
                  onClick={handleAnalyze}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-lg"
                >
                  Analyze Resume
                </button>
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
                {error}
              </div>
            )}

            {/* Features Section */}
            <div className="mt-16 grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <BarChart3 className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-800 mb-2">ATS Score</h3>
                <p className="text-sm text-gray-600">
                  Get a comprehensive ATS compatibility score for your resume
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <Briefcase className="w-12 h-12 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-800 mb-2">Job Matching</h3>
                <p className="text-sm text-gray-600">
                  Discover the best job roles that match your skills
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <Award className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-800 mb-2">Skill Analysis</h3>
                <p className="text-sm text-gray-600">
                  Identify skill gaps and get improvement suggestions
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Results Section */
          <div>
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
              <div className="flex border-b">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                    activeTab === 'overview'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Overview
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('jobs')}
                  className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                    activeTab === 'jobs'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    Job Matches
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('suggestions')}
                  className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                    activeTab === 'suggestions'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Award className="w-5 h-5" />
                    Suggestions
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                    activeTab === 'portfolio'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Download className="w-5 h-5" />
                    Portfolio
                  </div>
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="animate-fadeIn">
              {renderTabContent()}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white mt-16 py-6 border-t">
        <div className="container mx-auto px-4 text-center text-gray-600 text-sm">
          <p>© 2025 AI Resume Analyzer | Jain College of Engineering</p>
          <p className="mt-1">Developed by Abhay S Patange & Samiksha Desai</p>
        </div>
      </footer>
    </div>
  );
}

export default App;