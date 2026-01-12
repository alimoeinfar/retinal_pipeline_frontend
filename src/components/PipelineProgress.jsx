import React, { useState, useEffect, useRef } from 'react';
import StageCard from './StageCard';
import api from '../services/api';

// Global registry to prevent multiple polling instances for the same job
const pollingRegistry = new Set();

function PipelineProgress({ jobId, onComplete, onStatusUpdate }) {
  const [stages, setStages] = useState({
    stabilization: { status: 'pending', progress: 0, message: '' },
    segmentation: { status: 'pending', progress: 0, message: '' },
    magnification: { status: 'pending', progress: 0, message: '' }
  });
  const [error, setError] = useState(null);
  const [lastUpdateTime, setLastUpdateTime] = useState(Date.now());
  const isPollingRef = useRef(false);

  useEffect(() => {
    if (!jobId) return;

    // Prevent multiple polling instances for the same job (global check)
    if (pollingRegistry.has(jobId)) {
      console.log(`PipelineProgress: Job ${jobId} already being polled globally, skipping`);
      return;
    }

    // Prevent multiple polling instances for the same job (local check)
    if (isPollingRef.current) {
      console.log(`PipelineProgress: Already polling job ${jobId} locally, skipping`);
      return;
    }

    console.log(`PipelineProgress: Starting polling for job ${jobId}`);
    pollingRegistry.add(jobId);
    isPollingRef.current = true;
    
    let interval;
    let isMounted = true;

    // Start the job processing first
    const startJob = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/job/${jobId}/start`, {
          method: 'POST'
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.log('Job start response:', errorText);
          // Don't treat 400 as error - job might already be started
          if (response.status === 400) {
            console.log('Job already started or processing');
          } else {
            throw new Error('Failed to start job');
          }
        } else {
          console.log('Job started successfully');
        }
      } catch (err) {
        console.error('Error starting job:', err);
        if (isMounted) {
          setError('Failed to start processing');
        }
      }
    };

    const pollStatus = async () => {
      if (!isMounted) return;
      
      console.log(`PipelineProgress: Polling job ${jobId} at ${new Date().toLocaleTimeString()}`);
      
      try {
        const jobStatus = await api.getJobStatus(jobId);
        
        if (!isMounted) return; // Check again after async call
        
        console.log('Job status update:', {
          jobId,
          status: jobStatus.status,
          stages: jobStatus.stages
        });

        // Update stages from job status
        if (jobStatus.stages) {
          setStages(prev => ({
            ...prev,
            ...jobStatus.stages
          }));
        }

        // Pass status update to parent
        if (onStatusUpdate) {
          onStatusUpdate(jobStatus);
        }

        setLastUpdateTime(Date.now());

        // Stop polling when job is completed or failed
        if (jobStatus.status === 'completed' || jobStatus.status === 'failed') {
          if (interval) {
            clearInterval(interval);
            interval = null;
          }
          
          if (jobStatus.status === 'completed' && onComplete) {
            console.log('Job completed, calling onComplete');
            onComplete();
          } else if (jobStatus.status === 'failed') {
            setError(jobStatus.error || 'Processing failed');
          }
          return;
        }

        // Fallback: Check if all non-skipped stages are completed
        if (jobStatus.stages) {
          const stageEntries = Object.entries(jobStatus.stages);
          const activeStages = stageEntries.filter(([_, stage]) => stage.status !== 'skipped');
          const completedStages = activeStages.filter(([_, stage]) => stage.status === 'completed');
          
          if (activeStages.length > 0 && completedStages.length === activeStages.length) {
            console.log('All active stages completed, stopping polling');
            if (interval) {
              clearInterval(interval);
              interval = null;
            }
            if (onComplete) {
              onComplete();
            }
            return;
          }
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Error polling job status:', err);
        
        // If job not found (404), it means backend was restarted
        if (err.response?.status === 404) {
          console.log('Job not found, stopping polling');
          if (interval) {
            clearInterval(interval);
            interval = null;
          }
          setError('Job not found. The backend may have been restarted. Please upload the file again.');
        }
      }
    };

    // Start job and begin polling
    startJob();
    
    // Poll immediately
    pollStatus();

    // Set up polling interval - 5 seconds (same as image polling)
    console.log(`PipelineProgress: Setting up 5-second polling interval for job ${jobId}`);
    interval = setInterval(pollStatus, 5000);

    return () => {
      console.log(`PipelineProgress: Cleaning up polling for job ${jobId}`);
      isMounted = false;
      isPollingRef.current = false;
      pollingRegistry.delete(jobId);
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [jobId, onComplete]);

  const stageInfo = [
    {
      id: 'stabilization',
      title: 'Video Stabilization',
      description: 'Tracking optic disc and stabilizing video frames',
      icon: '🎯',
      color: 'blue'
    },
    {
      id: 'segmentation',
      title: 'Vessel Segmentation',
      description: 'Analyzing vessel patterns and extracting features',
      icon: '🔬',
      color: 'purple'
    },
    {
      id: 'magnification',
      title: 'Motion Magnification',
      description: 'Amplifying subtle vessel pulsations',
      icon: '📈',
      color: 'green'
    }
  ];

  if (error) {
    return (
      <div className="card p-8 border-red-500">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <span className="text-3xl">❌</span>
          </div>
          <h3 className="text-xl font-semibold text-red-700 mb-2">
            Processing Failed
          </h3>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          Pipeline Progress
        </h2>
        <div className="text-sm text-gray-600">
          {Object.values(stages).filter(s => s.status === 'completed').length} / {Object.values(stages).filter(s => s.status !== 'skipped').length} stages completed
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stageInfo.map((info) => (
          <StageCard
            key={info.id}
            title={info.title}
            description={info.description}
            icon={info.icon}
            color={info.color}
            status={stages[info.id].status}
            progress={stages[info.id].progress}
            message={stages[info.id].message}
          />
        ))}
      </div>

      {/* Progress Timeline */}
      <div className="card p-6 mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Processing Timeline
        </h3>
        <div className="space-y-3">
          {stageInfo.map((info, index) => (
            <div key={info.id} className="flex items-center gap-4">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold
                ${stages[info.id].status === 'completed' ? 'bg-green-500 text-white' :
                  stages[info.id].status === 'processing' ? 'bg-primary-500 text-white animate-pulse' :
                  stages[info.id].status === 'skipped' ? 'bg-orange-400 text-white' :
                  'bg-gray-300 text-gray-600'}
              `}>
                {stages[info.id].status === 'completed' ? '✓' : 
                 stages[info.id].status === 'skipped' ? '⏭' : 
                 index + 1}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{info.title}</div>
                {stages[info.id].message && (
                  <div className="text-sm text-gray-600">{stages[info.id].message}</div>
                )}
              </div>
              {stages[info.id].status === 'processing' && (
                <div className="text-sm text-primary-600 font-medium">
                  Processing...
                </div>
              )}
              {stages[info.id].status === 'skipped' && (
                <div className="text-sm text-orange-600 font-medium">
                  Skipped
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PipelineProgress;

