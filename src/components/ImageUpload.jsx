import React, { useState, useRef } from 'react';
import { Upload, File, X, Image } from 'lucide-react';
import api from '../services/api';

function ImageUpload({ onUploadSuccess }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/tiff'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif'];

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
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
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

      const response = await api.uploadImage(formData);
      
      // Start processing immediately
      await api.startJob(response.job_id);
      
      // Call success callback with job info
      onUploadSuccess(response.job_id, response.filename, 'image');
      
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
      setUploading(false);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className={`
          relative border-3 border-dashed rounded-2xl p-12 transition-all duration-300
          ${isDragging ? 'border-purple-500 bg-purple-50 scale-105' : 'border-gray-300 bg-white'}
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
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-purple-100 mb-6">
              <Image className="w-10 h-10 text-purple-600" />
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Upload Retinal Image
            </h3>
            
            <p className="text-gray-600 mb-6">
              Drag and drop your image file here, or click to browse
            </p>
            
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary bg-purple-600 hover:bg-purple-700"
            >
              Select Image
            </button>
            
            <p className="text-sm text-gray-500 mt-4">
              Supported formats: JPG, JPEG, PNG, BMP, TIFF
            </p>
          </div>
        ) : (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
              <File className="w-10 h-10 text-green-600" />
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Image Selected
            </h3>
            
            {preview && (
              <div className="mb-4">
                <img 
                  src={preview} 
                  alt="Preview" 
                  className="max-w-xs max-h-48 mx-auto rounded-lg border border-gray-200"
                />
              </div>
            )}
            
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
                className="btn-primary bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <div className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 inline mr-2" />
                    Analyze Image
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

export default ImageUpload;
