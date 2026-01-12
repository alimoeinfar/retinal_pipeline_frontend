import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import api from '../services/api';

function ImageProgress({ jobId, onComplete, onStatusUpdate }) {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!jobId) return;

    let interval;
    let isMounted = true;

    const pollStatus = async () => {
      if (!isMounted) return;
      
      try {
        const jobStatus = await api.getJobStatus(jobId);
        
        if (!isMounted) return; // Check again after async call
        
        setStatus(jobStatus);
        
        if (onStatusUpdate) {
          onStatusUpdate(jobStatus);
        }

        // Stop polling when job is completed or failed
        if (jobStatus.status === 'completed' || jobStatus.status === 'failed') {
          if (interval) {
            clearInterval(interval);
            interval = null;
          }
          
          if (jobStatus.status === 'completed' && onComplete) {
            onComplete();
          } else if (jobStatus.status === 'failed') {
            setError(jobStatus.error || 'Processing failed');
          }
          return;
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Error polling status:', err);
        setError('Failed to get job status');
        if (interval) {
          clearInterval(interval);
          interval = null;
        }
      }
    };

    // Poll immediately
    pollStatus();

    // Set up polling interval - 5 seconds (5000ms)
    interval = setInterval(pollStatus, 5000);

    return () => {
      isMounted = false;
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [jobId]);

  if (!status) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  const segmentationStage = status.stages?.segmentation || {};
  const isProcessing = status.status === 'processing';
  const isCompleted = status.status === 'completed';
  const isFailed = status.status === 'failed';

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Image Segmentation Progress
      </h3>

      <div className="space-y-4">
        {/* Segmentation Stage */}
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            {segmentationStage.status === 'completed' ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : segmentationStage.status === 'processing' ? (
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            ) : segmentationStage.status === 'failed' ? (
              <AlertCircle className="w-6 h-6 text-red-500" />
            ) : (
              <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-gray-900">
                🔬 Segmentation Analysis
              </span>
              <span className="text-sm text-gray-600">
                {segmentationStage.progress || 0}%
              </span>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  segmentationStage.status === 'completed' ? 'bg-green-500' :
                  segmentationStage.status === 'processing' ? 'bg-purple-500' :
                  segmentationStage.status === 'failed' ? 'bg-red-500' :
                  'bg-gray-300'
                }`}
                style={{ width: `${segmentationStage.progress || 0}%` }}
              ></div>
            </div>
            
            {segmentationStage.message && (
              <p className="text-sm text-gray-600 mt-1">
                {segmentationStage.message}
              </p>
            )}
          </div>
        </div>

        {/* Overall Status */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-900">Overall Status:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              isCompleted ? 'bg-green-100 text-green-800' :
              isProcessing ? 'bg-purple-100 text-purple-800' :
              isFailed ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
            </span>
          </div>
          
          {error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ImageProgress;
