// FileUpload component - Premium Design
import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';

const FileUpload = ({ onFileSelect, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      setError('Please upload a PDF or DOCX file');
      return false;
    }

    if (file.size > maxSize) {
      setError('File size should not exceed 5MB');
      return false;
    }

    setError('');
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        onFileSelect(file);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        onFileSelect(file);
      }
    }
  };

  return (
    <div className="upload-premium-wrapper">
      <div
        className={`upload-zone-premium ${dragActive ? 'upload-zone-drag' : ''} ${selectedFile ? 'upload-zone-selected' : ''} ${isLoading ? 'upload-zone-loading' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="resume-upload"
          className="hidden"
          accept=".pdf,.docx"
          onChange={handleChange}
          disabled={isLoading}
        />

        <label
          htmlFor="resume-upload"
          className="upload-label-premium"
        >
          <div className="upload-icon-wrapper">
            {selectedFile ? (
              <div className="upload-icon-success">
                <CheckCircle2 className="upload-icon" />
              </div>
            ) : (
              <div className="upload-icon-default">
                <Upload className="upload-icon" />
              </div>
            )}
          </div>

          <div className="upload-content">
            {selectedFile ? (
              <>
                <h3 className="upload-title-premium">
                  {selectedFile.name}
                </h3>
                <p className="upload-size">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </>
            ) : (
              <>
                <h3 className="upload-title-premium">
                  Drag & drop your resume here
                </h3>
                <p className="upload-subtitle">
                  or click to browse files
                </p>
              </>
            )}
          </div>

          <div className="upload-file-types">
            <span className="file-type-badge">PDF</span>
            <span className="file-type-separator">•</span>
            <span className="file-type-badge">DOCX</span>
            <span className="file-type-separator">•</span>
            <span className="file-type-badge">Max 5MB</span>
          </div>
        </label>

        {/* Glow effect overlay */}
        {dragActive && (
          <div className="upload-glow-overlay" />
        )}
      </div>

      {error && (
        <div className="error-premium-upload">
          <AlertCircle className="error-icon" />
          <span>{error}</span>
        </div>
      )}

      {isLoading && (
        <div className="loading-premium">
          <div className="loading-spinner-premium">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
          </div>
          <p className="loading-text">Analyzing your resume with AI...</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;