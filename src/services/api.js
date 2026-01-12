/**
 * API Service for communicating with the FastAPI backend
 */

import axios from 'axios';

// Use environment variable or fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const OUTPUTS_CDN_URL = import.meta.env.VITE_OUTPUTS_CDN_URL || '';

const api = {
  /**
   * Upload a video file
   */
  uploadFile: async (formData) => {
    const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Upload an image file for segmentation
   */
  uploadImage: async (formData) => {
    const response = await axios.post(`${API_BASE_URL}/api/upload-image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Start job processing
   */
  startJob: async (jobId) => {
    const response = await axios.post(`${API_BASE_URL}/api/job/${jobId}/start`);
    return response.data;
  },

  /**
   * Get job status
   */
  getJobStatus: async (jobId) => {
    const response = await axios.get(`${API_BASE_URL}/api/job/${jobId}`);
    return response.data;
  },

  /**
   * Get job results (list of files)
   */
  getResults: async (jobId) => {
    const response = await axios.get(`${API_BASE_URL}/api/job/${jobId}/results`);
    return response.data;
  },

  /**
   * Download a specific file
   */
  downloadFile: (jobId, filename) => {
    // Use CDN URL for outputs if available, otherwise use API
    if (OUTPUTS_CDN_URL && filename.match(/\.(mp4|mov|avi|mkv|jpg|jpeg|png|json)$/i)) {
      return `${OUTPUTS_CDN_URL}/${jobId}/${filename}`;
    }
    return `${API_BASE_URL}/api/job/${jobId}/download/${filename}`;
  },

  /**
   * Download all files as ZIP
   */
  downloadAllFiles: (jobId) => {
    return `${API_BASE_URL}/api/job/${jobId}/download-all`;
  },

  /**
   * Get JSON file content
   */
  getFileContent: async (url) => {
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Get video URL (with CDN support)
   */
  getVideoUrl: (jobId, filename) => {
    if (OUTPUTS_CDN_URL) {
      return `${OUTPUTS_CDN_URL}/${jobId}/${filename}`;
    }
    return `${API_BASE_URL}/api/video/${jobId}/${filename}`;
  },
};

export default api;
