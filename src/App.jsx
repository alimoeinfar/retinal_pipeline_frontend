import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import ImageUpload from './components/ImageUpload';
import PipelineProgress from './components/PipelineProgress';
import ImageProgress from './components/ImageProgress';
import ResultsView from './components/ResultsView';
import ImageResults from './components/ImageResults';
import { Eye, Video, Image } from 'lucide-react';

function App() {
  const [mode, setMode] = useState('video'); // 'video' or 'image'
  const [jobId, setJobId] = useState(null);
  const [filename, setFilename] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [jobStatus, setJobStatus] = useState(null);

  const handleUploadSuccess = (jobId, filename, type = 'video') => {
    setJobId(jobId);
    setFilename(filename);
    setMode(type);
    setIsProcessing(true);
    setIsComplete(false);
    setJobStatus(null);
  };

  const handleProcessingComplete = useCallback(() => {
    setIsComplete(true);
    setIsProcessing(false);
  }, []);

  const handleStatusUpdate = useCallback((status) => {
    setJobStatus(status);
    // Update processing state based on job status
    if (status.status === 'completed' || status.status === 'failed') {
      setIsProcessing(false);
      if (status.status === 'completed') {
        setIsComplete(true);
      }
    }
  }, []);

  const handleReset = () => {
    setJobId(null);
    setFilename('');
    setIsProcessing(false);
    setIsComplete(false);
    setJobStatus(null);
    setMode('video');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-600 rounded-lg">
              <Eye className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Retinal Pipeline
              </h1>
              <p className="text-sm text-gray-600">
                AI-Powered Retinal Video Analysis & Processing
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!jobId && (
          <div className="mb-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                Choose Analysis Type
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto mb-6">
                Select whether you want to analyze a video (full pipeline) or an image (segmentation only).
              </p>
              
              {/* Mode Selector */}
              <div className="flex justify-center gap-4 mb-8">
                <button
                  onClick={() => setMode('video')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                    mode === 'video' 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Video className="w-5 h-5" />
                  Video Analysis
                </button>
                <button
                  onClick={() => setMode('image')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                    mode === 'image' 
                      ? 'bg-purple-600 text-white shadow-lg' 
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Image className="w-5 h-5" />
                  Image Segmentation
                </button>
              </div>
            </div>
            
            {/* Upload Component */}
            {mode === 'video' ? (
              <div>
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Upload Your Retinal Video
                  </h3>
                  <p className="text-gray-600">
                    Full pipeline: stabilization, segmentation, and motion magnification
                  </p>
                </div>
                <FileUpload onUploadSuccess={handleUploadSuccess} />
              </div>
            ) : (
              <div>
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Upload Your Retinal Image
                  </h3>
                  <p className="text-gray-600">
                    Segmentation analysis: vessel detection and quantitative measurements
                  </p>
                </div>
                <ImageUpload onUploadSuccess={handleUploadSuccess} />
              </div>
            )}
          </div>
        )}

        {jobId && (
          <div>
            <div className="mb-6 card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className={`text-xl font-semibold ${isComplete ? 'text-green-700' : 'text-gray-900'}`}>
                    {isComplete ? '✓ Processing Complete: ' : 'Processing: '}{filename}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">Job ID: {jobId}</p>
                </div>
                {isComplete ? (
                  <button
                    onClick={handleReset}
                    className="btn-primary"
                  >
                    Process Another {mode === 'video' ? 'Video' : 'Image'}
                  </button>
                ) : (
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel & Upload New
                  </button>
                )}
              </div>
            </div>
            
            {/* Show progress based on mode */}
            {mode === 'video' ? (
              <PipelineProgress 
                jobId={jobId} 
                onComplete={handleProcessingComplete}
                onStatusUpdate={handleStatusUpdate}
              />
            ) : (
              <ImageProgress 
                jobId={jobId} 
                onComplete={handleProcessingComplete}
                onStatusUpdate={handleStatusUpdate}
              />
            )}
            
            {/* Show results based on mode */}
            {mode === 'video' ? (
              <ResultsView 
                jobId={jobId} 
                isProcessing={isProcessing}
                jobStatus={jobStatus}
              />
            ) : (
              <ImageResults 
                jobId={jobId} 
                isProcessing={isProcessing}
                jobStatus={jobStatus}
              />
            )}
          </div>
        )}

        {/* Info Cards */}
        {!jobId && mode === 'video' && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Stabilization
              </h3>
              <p className="text-gray-600 text-sm">
                Advanced YOLO-based optic disc tracking with DBSCAN clustering for smooth, stable video output.
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🔬</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Segmentation
              </h3>
              <p className="text-gray-600 text-sm">
                Deep learning-based vessel segmentation with quantitative feature extraction and regional analysis.
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📈</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Magnification
              </h3>
              <p className="text-gray-600 text-sm">
                Eulerian motion magnification to amplify subtle vessel pulsations for enhanced visualization.
              </p>
            </div>
          </div>
        )}

        {/* Image Mode Info Cards */}
        {!jobId && mode === 'image' && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🔬</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Vessel Segmentation
              </h3>
              <p className="text-gray-600 text-sm">
                Deep learning-based retinal vessel detection and segmentation with precise boundary identification.
              </p>
            </div>
            
            <div className="card p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Quantitative Analysis
              </h3>
              <p className="text-gray-600 text-sm">
                Automated measurement of vessel features, optic disc detection, and regional analysis with detailed metrics.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-600 text-sm">
            Retinal Pipeline v1.0 - Advanced Medical Image Processing
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

