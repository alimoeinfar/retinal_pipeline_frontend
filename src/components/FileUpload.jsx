import React, { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';
import api from '../services/api';

function FileUpload({ onUploadSuccess }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [enableMagnification, setEnableMagnification] = useState(true);
  const fileInputRef = useRef(null);

  const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
  const allowedExtensions = ['.mov', '.mp4', '.avi', '.mkv'];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file) => {
    setError('');
    
    // Check file extension
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(extension)) {
      setError(`Invalid file type. Allowed: ${allowedExtensions.join(', ')}`);
      return;
    }
    
    setSelectedFile(file);
  };

  const handleFileInputChange = (e) => {
    if (e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('enable_magnification', enableMagnification);

      const response = await api.uploadFile(formData);
      
      // Call success callback with job info
      onUploadSuccess(response.job_id, response.filename);
      
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
      setUploading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Magnification Toggle */}
      <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-1">Processing Options</h4>
            <p className="text-sm text-gray-600">
              Choose whether to include motion magnification in the pipeline
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-medium ${enableMagnification ? 'text-gray-500' : 'text-gray-900'}`}>
              Skip Magnification
            </span>
            <button
              onClick={() => setEnableMagnification(!enableMagnification)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                enableMagnification ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  enableMagnification ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-medium ${enableMagnification ? 'text-gray-900' : 'text-gray-500'}`}>
              Include Magnification
            </span>
          </div>
        </div>
        {enableMagnification && (
          <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <span className="font-medium">Magnification enabled:</span> The pipeline will amplify subtle vessel pulsations for enhanced visualization.
            </p>
          </div>
        )}
        {!enableMagnification && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-700">
              <span className="font-medium">Magnification disabled:</span> The pipeline will only perform stabilization and segmentation.
            </p>
          </div>
        )}
      </div>

      <div
        className={`
          relative border-3 border-dashed rounded-2xl p-12 transition-all duration-300
          ${isDragging ? 'border-primary-500 bg-primary-50 scale-105' : 'border-gray-300 bg-white'}
          ${selectedFile ? 'border-green-500 bg-green-50' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={allowedExtensions.join(',')}
          onChange={handleFileInputChange}
          className="hidden"
        />

        {!selectedFile ? (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-100 mb-6">
              <Upload className="w-10 h-10 text-primary-600" />
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Upload Retinal Video
            </h3>
            
            <p className="text-gray-600 mb-6">
              Drag and drop your video file here, or click to browse
            </p>
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary"
            >
              Select File
            </button>
            
            <p className="text-sm text-gray-500 mt-4">
              Supported formats: MOV, MP4, AVI, MKV
            </p>
          </div>
        ) : (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
              <File className="w-10 h-10 text-green-600" />
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              File Selected
            </h3>
            
            <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
              <p className="font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-sm text-gray-600 mt-1">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={clearSelection}
                className="btn-secondary"
                disabled={uploading}
              >
                <X className="w-4 h-4 inline mr-2" />
                Remove
              </button>
              
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <div className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 inline mr-2" />
                    Start Processing
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}

export default FileUpload;

