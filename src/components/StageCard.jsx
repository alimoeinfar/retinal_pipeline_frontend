import React from 'react';
import { Loader2, CheckCircle2, Clock } from 'lucide-react';

function StageCard({ title, description, icon, color, status, progress, message }) {
  const getStatusColor = () => {
    switch (status) {
      case 'completed':
        return 'border-green-500 bg-green-50';
      case 'processing':
        return 'border-primary-500 bg-primary-50 shadow-lg';
      case 'failed':
        return 'border-red-500 bg-red-50';
      case 'skipped':
        return 'border-orange-300 bg-orange-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-6 h-6 text-green-600" />;
      case 'processing':
        return <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />;
      case 'failed':
        return <span className="text-2xl">❌</span>;
      case 'skipped':
        return <span className="text-2xl">⏭️</span>;
      default:
        return <Clock className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'processing':
        return 'Processing';
      case 'failed':
        return 'Failed';
      case 'skipped':
        return 'Skipped';
      default:
        return 'Pending';
    }
  };

  return (
    <div className={`stage-card p-6 ${getStatusColor()}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`
          w-14 h-14 rounded-xl flex items-center justify-center text-3xl
          ${status === 'processing' ? 'animate-pulse-slow' : ''}
        `}>
          {icon}
        </div>
        <div>{getStatusIcon()}</div>
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {title}
      </h3>
      
      <p className="text-sm text-gray-600 mb-4">
        {description}
      </p>

      <div className="flex items-center gap-2 text-sm font-medium">
        <div className={`
          px-3 py-1 rounded-full
          ${status === 'completed' ? 'bg-green-200 text-green-800' :
            status === 'processing' ? 'bg-primary-200 text-primary-800' :
            status === 'failed' ? 'bg-red-200 text-red-800' :
            status === 'skipped' ? 'bg-orange-200 text-orange-800' :
            'bg-gray-200 text-gray-600'}
        `}>
          {getStatusText()}
        </div>
      </div>

      {(status === 'processing' || status === 'skipped') && message && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-600">{message}</p>
        </div>
      )}

      {status === 'processing' && progress > 0 && (
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default StageCard;

