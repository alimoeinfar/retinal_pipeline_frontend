import React, { useState, useEffect, useRef } from 'react';
import { Download, FileVideo, FileImage, FileJson, Package, Loader2 } from 'lucide-react';
import api from '../services/api';
import VideoPlayer from './VideoPlayer';
import ImageGallery from './ImageGallery';
import JsonTable from './JsonTable';

function ResultsView({ jobId, isProcessing, jobStatus }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analysisData, setAnalysisData] = useState(null);
  const pollIntervalRef = useRef(null);

  useEffect(() => {
    if (!jobId) return;

    // Initial load
    loadResults();

    // If processing, poll for new results every 3 seconds
    if (isProcessing) {
      console.log('Starting results polling for job:', jobId);
      pollIntervalRef.current = setInterval(() => {
        loadResults();
      }, 3000);
    } else {
      // Final load when completed - stop polling immediately
      console.log('Processing complete, stopping results polling for job:', jobId);
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      loadResults();
    }

    // Cleanup
    return () => {
      if (pollIntervalRef.current) {
        console.log('Cleaning up results polling for job:', jobId);
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [jobId, isProcessing]);

  // Additional effect to stop polling when job status indicates completion
  useEffect(() => {
    if (jobStatus?.status === 'completed' && pollIntervalRef.current) {
      console.log('Job status completed, stopping results polling');
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, [jobStatus?.status]);

  const loadResults = async () => {
    try {
      const response = await api.getResults(jobId);
      setFiles(response.files);

      // Load analysis JSON if available
      const analysisFile = response.files.find(f => f.filename === 'analysis_results.json');
      if (analysisFile && !analysisData) {
        const data = await api.getFileContent(analysisFile.url);
        setAnalysisData(data);
      }

      setLoading(false);
    } catch (error) {
      console.error('Failed to load results:', error);
      setLoading(false);
    }
  };

  const handleDownloadAll = () => {
    window.open(`/api/job/${jobId}/download-all`, '_blank');
  };

  // Categorize files by stage
  let stabilizationFiles = files.filter(f => 
    f.filename.includes('stabilized') && 
    !f.filename.includes('magnified') &&
    !f.filename.includes('sharpest_frame') &&
    !f.filename.includes('template')
  );
  
  // Prefer temp AVI file if it exists, otherwise show all
  const tempAviFile = stabilizationFiles.find(f => f.filename.includes('__tmp'));
  if (tempAviFile) {
    stabilizationFiles = [tempAviFile];
  }
  
  const segmentationFiles = files.filter(f => 
    (f.filename.includes('segmentation') || 
    f.filename.includes('optic_disc') || 
    f.filename.includes('ring') ||
    f.filename.includes('analysis_results')) &&
    f.filename !== 'input_image.png'
    // Note: Excluding detection_results, segmentation_summary, and input_image from display
  );
  
  const magnificationFiles = files.filter(f => 
    f.filename.includes('magnified') ||
    f.filename.includes('filtered')
  );

  // Get stage completion status
  const stabilizationComplete = jobStatus?.stages?.stabilization?.status === 'completed';
  const segmentationComplete = jobStatus?.stages?.segmentation?.status === 'completed';
  const magnificationComplete = jobStatus?.stages?.magnification?.status === 'completed';

  // Don't show anything if no files yet
  if (files.length === 0) {
    return null;
  }

  return (
    <div className="mt-8 space-y-8">
      {/* Header Section */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {isProcessing ? 'Results (Updating...)' : 'All Results Ready'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {files.length} file{files.length !== 1 ? 's' : ''} generated
            </p>
          </div>
          {!isProcessing && (
            <button
              onClick={handleDownloadAll}
              className="btn-primary flex items-center gap-2"
            >
              <Package className="w-5 h-5" />
              Download All as ZIP
            </button>
          )}
        </div>
      </div>

      {/* Stage 1: Stabilization Results */}
      {stabilizationFiles.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Stabilization Results
                </h2>
                <p className="text-sm text-gray-600">
                  {stabilizationComplete ? 'Completed' : 'Available'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {stabilizationFiles.filter(f => f.type === 'video').map((video) => (
              <VideoPlayer
                key={video.filename}
                filename={video.filename}
                url={video.url}
                size={video.size}
              />
            ))}
            {stabilizationFiles.filter(f => f.type === 'image').map((image) => (
              <div key={image.filename} className="card overflow-hidden">
                <img src={image.url} alt={image.filename} className="w-full h-auto" />
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{image.filename}</p>
                    <a
                      href={image.url}
                      download={image.filename}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4 text-gray-600" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stage 2: Segmentation Results */}
      {segmentationFiles.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🔬</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Segmentation & Analysis Results
                </h2>
                <p className="text-sm text-gray-600">
                  {segmentationComplete ? 'Completed' : 'Available'}
                </p>
              </div>
            </div>
          </div>

          {/* Analysis Results Table */}
          {analysisData && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Vessel Analysis Data
              </h3>
              <JsonTable data={analysisData} />
            </div>
          )}

          {/* Segmentation Images */}
          {segmentationFiles.filter(f => f.type === 'image').length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Visualization Images
              </h3>
              <ImageGallery images={segmentationFiles.filter(f => f.type === 'image')} />
            </div>
          )}
        </div>
      )}

      {/* Stage 3: Magnification Results - Only show when magnification is complete */}
      {magnificationFiles.length > 0 && magnificationComplete && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Motion Magnification Results
                </h2>
                <p className="text-sm text-gray-600">
                  Completed
                </p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {magnificationFiles.filter(f => f.type === 'video').map((video) => (
              <VideoPlayer
                key={video.filename}
                filename={video.filename}
                url={video.url}
                size={video.size}
              />
            ))}
          </div>
        </div>
      )}

      {/* Show magnification section as "In Progress" when not complete but files exist */}
      {magnificationFiles.length > 0 && !magnificationComplete && (
        <div className="card p-6 border-green-200 bg-green-50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Motion Magnification Results
                </h2>
                <p className="text-sm text-gray-600">
                  Processing... Videos will appear when complete
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-green-600">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-medium">In Progress</span>
            </div>
          </div>
          
          <div className="text-center py-8">
            <div className="inline-flex items-center gap-2 text-green-600">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Generating magnification videos...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultsView;

