import React, { useState, useEffect } from 'react';
import api from '../services/api';

function JsonTable({ data, fileUrl }) {
  const [jsonData, setJsonData] = useState(data);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (fileUrl && !data) {
      const fetchJsonData = async () => {
        setLoading(true);
        setError(null);
        try {
          const response = await api.getFileContent(fileUrl);
          setJsonData(response);
        } catch (err) {
          console.error('Error fetching JSON data:', err);
          setError('Failed to load analysis data');
        } finally {
          setLoading(false);
        }
      };
      
      fetchJsonData();
    }
  }, [fileUrl, data]);

  if (loading) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading analysis data...</span>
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

  if (jsonData === null || jsonData === undefined) {
    return (
      <div className="card p-6">
        <div className="text-center text-gray-600">
          <p>No analysis data available</p>
        </div>
      </div>
    );
  }

  // Determine the type of JSON data and render appropriate table
  const renderTable = () => {
    if (Array.isArray(jsonData)) {
      return renderArrayTable(jsonData);
    } else if (typeof jsonData === 'object' && jsonData !== null) {
      // Check if it looks like analysis results (has regions with caliber data)
      const keys = Object.keys(jsonData);
      const firstKey = keys[0];
      const firstValue = jsonData[firstKey];
      
      if (firstValue && typeof firstValue === 'object' && 
          (firstValue.caliber || firstValue.fractal_dimension)) {
        return renderAnalysisResultsTable(jsonData);
      } else {
        return renderGenericObjectTable(jsonData);
      }
    } else {
      return renderSimpleValue(jsonData);
    }
  };

  // Render analysis results table (original format)
  const renderAnalysisResultsTable = (data) => {
    const regions = Object.keys(data);
    
    return (
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Region</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Fractal Dimension</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Mean Caliber</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Median Caliber</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">P10</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">P90</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Max</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {regions.map((region, index) => {
                const regionData = data[region] || {};
                const caliber = regionData.caliber || {};
                
                return (
                  <tr key={region} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{region}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{regionData.fractal_dimension?.toFixed(4) || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{caliber.mean?.toFixed(3) || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{caliber.median?.toFixed(3) || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{caliber.p10?.toFixed(3) || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{caliber.p90?.toFixed(3) || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{caliber.max?.toFixed(3) || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{caliber.count || 'N/A'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Metrics Explanation:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-600">
            <div><strong>Fractal Dimension:</strong> Complexity measure of vessel branching pattern (1.0-2.0)</div>
            <div><strong>Mean/Median Caliber:</strong> Average vessel thickness in pixels</div>
            <div><strong>P10/P90:</strong> 10th and 90th percentile vessel thickness</div>
            <div><strong>Count:</strong> Number of vessel segments analyzed</div>
          </div>
        </div>
      </div>
    );
  };

  // Render generic object as key-value table
  const renderGenericObjectTable = (data) => {
    const entries = Object.entries(data);
    
    return (
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Property</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {entries.map(([key, value], index) => (
                <tr key={key} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{key}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {typeof value === 'object' && value !== null ? 
                      JSON.stringify(value, null, 2) : 
                      String(value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // Render array as table
  const renderArrayTable = (data) => {
    if (data.length === 0) {
      return (
        <div className="card p-6">
          <div className="text-center text-gray-600">
            <p>Empty array</p>
          </div>
        </div>
      );
    }

    // If array contains objects, create table with object properties as columns
    if (typeof data[0] === 'object' && data[0] !== null) {
      const columns = Object.keys(data[0]);
      
      return (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {columns.map(col => (
                    <th key={col} className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                      {col.charAt(0).toUpperCase() + col.slice(1).replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    {columns.map(col => (
                      <td key={col} className="px-6 py-4 text-sm text-gray-700">
                        {typeof item[col] === 'object' && item[col] !== null ? 
                          JSON.stringify(item[col]) : 
                          String(item[col] || 'N/A')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    } else {
      // Simple array of primitives
      return (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Index</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{index}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{String(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
  };

  // Render simple value
  const renderSimpleValue = (value) => (
    <div className="card p-6">
      <div className="text-center">
        <span className="text-lg font-medium text-gray-900">{String(value)}</span>
      </div>
    </div>
  );

  return renderTable();
}

export default JsonTable;

