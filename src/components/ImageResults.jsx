import React, { useState, useEffect } from 'react';
import { Download, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import api from '../services/api';
import ImageGallery from './ImageGallery';
import JsonTable from './JsonTable';

function ImageResults({ jobId, isProcessing, jobStatus }) {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!jobId) return;

    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const data = await api.getResults(jobId);
        setResults(data);
      } catch (err) {
        console.error('Error fetching results:', err);
        setError('Failed to load results');
      } finally {
        setLoading(false);
      }
    };

    // Fetch results immediately
    fetchResults();

    // Set up polling if still processing
    // Reduced polling rate to 5 seconds for better performance
    let interval;
    if (isProcessing) {
      interval = setInterval(fetchResults, 5000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [jobId, isProcessing]);

  if (loading && !results) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading results...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6">
        <div className="text-center text-red-600">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!results || !results.files || results.files.length === 0) {
    return (
      <div className="card p-6">
        <div className="text-center text-gray-600">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No results available yet.</p>
          {isProcessing && <p className="text-sm mt-1">Processing in progress...</p>}
        </div>
      </div>
    );
  }

  // Separate files by type
  // Exclude input_image.png from display
  const imageFiles = results.files.filter(file => 
    file.type === 'image' && file.filename !== 'input_image.png'
  );
  // Only show analysis_results.json, exclude detection_results.json and segmentation_summary.json
  const jsonFiles = results.files.filter(file => 
    file.type === 'json' && file.filename === 'analysis_results.json'
  );
  const otherFiles = results.files.filter(file => !['image', 'json'].includes(file.type));

  const isComplete = jobStatus?.status === 'completed';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Segmentation Results
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {results.files.length} files generated
            </p>
          </div>
          
          {isComplete && (
            <div className="flex gap-2">
              <a
                href={api.downloadAllFiles(jobId)}
                className="btn-secondary"
                download
              >
                <Download className="w-4 h-4 inline mr-2" />
                Download All
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Image Gallery */}
      {imageFiles.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Segmentation Images
          </h3>
          <ImageGallery files={imageFiles} />
        </div>
      )}

      {/* Analysis Results */}
      {jsonFiles.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Analysis Results
          </h3>
          <div className="space-y-4">
            {jsonFiles.map((file, index) => (
              <div key={index}>
                <h4 className="font-medium text-gray-900 mb-2">{file.filename}</h4>
                <JsonTable fileUrl={file.url} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other Files */}
      {otherFiles.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Other Files
          </h3>
          <div className="space-y-2">
            {otherFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{file.filename}</p>
                  <p className="text-sm text-gray-600">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <a
                  href={api.downloadFile(jobId, file.filename)}
                  className="btn-secondary"
                  download
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processing Status */}
      {isProcessing && (
        <div className="card p-4 bg-purple-50 border-purple-200">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-purple-800 text-sm">
              Processing in progress... Results will update automatically.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageResults;
