import React, { useRef, useEffect } from 'react';
import { Download } from 'lucide-react';

function VideoPlayer({ filename, url, size }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleError = (e) => {
      console.error('Video error:', e);
      console.error('Video src:', video.src);
      console.error('Video error code:', video.error?.code);
      console.error('Video error message:', video.error?.message);
    };

    const handleLoadedData = () => {
      console.log('Video loaded successfully:', url);
    };

    video.addEventListener('error', handleError);
    video.addEventListener('loadeddata', handleLoadedData);

    return () => {
      video.removeEventListener('error', handleError);
      video.removeEventListener('loadeddata', handleLoadedData);
    };
  }, [url]);
  const getVideoTitle = (filename) => {
    if (filename.includes('stabilized')) return 'Stabilized Video';
    if (filename.includes('magnified')) return 'Magnified Video';
    return filename;
  };

  const getVideoDescription = (filename) => {
    if (filename.includes('stabilized') && !filename.includes('magnified')) {
      return 'Video stabilized with optic disc tracking';
    }
    if (filename.includes('magnified')) {
      return 'Motion-magnified vessel pulsations';
    }
    return '';
  };

  return (
    <div className="card overflow-hidden">
      <div className="aspect-video bg-black">
        <video
          ref={videoRef}
          key={url}
          controls
          className="w-full h-full"
          preload="metadata"
          playsInline
        >
          <source src={url} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">
              {getVideoTitle(filename)}
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              {getVideoDescription(filename)}
            </p>
            <p className="text-xs text-gray-500">
              {(size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
          
          <a
            href={url}
            download={filename}
            className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Download video"
          >
            <Download className="w-5 h-5 text-gray-600" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;

