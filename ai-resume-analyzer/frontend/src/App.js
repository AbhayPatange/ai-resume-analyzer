// App.js - main app component
import React, { useState } from 'react';
import { FileText, BarChart3, Briefcase, Award, Download, Shield, Sparkles } from 'lucide-react';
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
    <div className="app-premium">
      {/* Premium Navigation */}
      <header className="premium-nav">
        <div className="container-premium">
          <div className="nav-content">
            <div className="nav-brand">
              <div className="nav-icon-wrapper">
                <Sparkles className="nav-icon" />
              </div>
              <div>
                <h1 className="nav-title">AI Resume Analyzer</h1>
                <p className="nav-tagline">AI-Powered Career Optimization</p>
              </div>
            </div>
            {analysisData && (
              <button
                onClick={handleReset}
                className="btn-nav-reset"
              >
                Analyze New Resume
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-premium">
        {!analysisData ? (
          <div className="hero-section">
            <div className="container-premium">
              {/* Hero Content */}
              <div className="hero-content">
                <h2 className="hero-title">
                  Optimize Your Resume With <span className="gradient-text">AI Precision</span>
                </h2>
                <p className="hero-subtitle">
                  Upload your resume and get actionable insights to boost your job success.
                </p>
              </div>

              {/* Trust Badge */}
              <div className="trust-badge">
                <Shield className="trust-icon" />
                <span>Secured Uploads — No Data Shared</span>
              </div>

              {/* Central Upload Card */}
              <div className="upload-section">
                <FileUpload 
                  onFileSelect={handleFileSelect} 
                  isLoading={isLoading}
                />

                {selectedFile && !isLoading && (
                  <div className="cta-container">
                    <button
                      onClick={handleAnalyze}
                      className="btn-primary-premium"
                    >
                      <Sparkles className="btn-icon" />
                      Get AI Resume Insights
                    </button>
                  </div>
                )}

                {error && (
                  <div className="error-premium">
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* Feature Cards */}
              <div className="features-grid">
                <div className="feature-card-premium">
                  <div className="feature-icon-wrapper feature-icon-blue">
                    <BarChart3 className="feature-icon" />
                  </div>
                  <h3 className="feature-title">ATS Compatibility Score</h3>
                  <p className="feature-description">
                    Get a comprehensive ATS compatibility score that shows how well your resume performs in applicant tracking systems.
                  </p>
                </div>

                <div className="feature-card-premium">
                  <div className="feature-icon-wrapper feature-icon-indigo">
                    <Briefcase className="feature-icon" />
                  </div>
                  <h3 className="feature-title">Smart Job Match</h3>
                  <p className="feature-description">
                    Discover the best job roles that align with your skills and experience, ranked by match percentage.
                  </p>
                </div>

                <div className="feature-card-premium">
                  <div className="feature-icon-wrapper feature-icon-purple">
                    <Award className="feature-icon" />
                  </div>
                  <h3 className="feature-title">Skill Gap Insights</h3>
                  <p className="feature-description">
                    Identify skill gaps and receive personalized suggestions to improve your resume's competitiveness.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Results Section */
          <div className="results-section">
            <div className="container-premium">
              {/* Premium Tabs */}
              <div className="tabs-premium">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`tab-premium ${activeTab === 'overview' ? 'tab-active' : ''}`}
                >
                  <BarChart3 className="tab-icon" />
                  <span>Overview</span>
                  {activeTab === 'overview' && <div className="tab-indicator-premium" />}
                </button>

                <button
                  onClick={() => setActiveTab('jobs')}
                  className={`tab-premium ${activeTab === 'jobs' ? 'tab-active' : ''}`}
                >
                  <Briefcase className="tab-icon" />
                  <span>Job Matches</span>
                  {activeTab === 'jobs' && <div className="tab-indicator-premium" />}
                </button>

                <button
                  onClick={() => setActiveTab('suggestions')}
                  className={`tab-premium ${activeTab === 'suggestions' ? 'tab-active' : ''}`}
                >
                  <Award className="tab-icon" />
                  <span>Suggestions</span>
                  {activeTab === 'suggestions' && <div className="tab-indicator-premium" />}
                </button>

                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`tab-premium ${activeTab === 'portfolio' ? 'tab-active' : ''}`}
                >
                  <Download className="tab-icon" />
                  <span>Portfolio</span>
                  {activeTab === 'portfolio' && <div className="tab-indicator-premium" />}
                </button>
              </div>

              {/* Tab Content */}
              <div className="tab-content-premium">
                {renderTabContent()}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Premium Footer */}
      <footer className="footer-premium">
        <div className="container-premium">
          <p className="footer-text">© 2025 AI Resume Analyzer · Jain College of Engineering</p>
          <p className="footer-text-secondary">Developed by Abhay Patange & Samiksha Desai</p>
        </div>
      </footer>
    </div>
  );
}

export default App;