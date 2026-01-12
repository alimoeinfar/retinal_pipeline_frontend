import React, { useState, useEffect } from 'react';
import { Download, X, ZoomIn, AlertCircle, Loader2 } from 'lucide-react';

function ImageGallery({ files, images }) {
  // Support both 'files' and 'images' props for backward compatibility
  const imageList = files || images || [];
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageErrors, setImageErrors] = useState(new Set());
  const [imageLoading, setImageLoading] = useState(new Set());
  const [imageValidated, setImageValidated] = useState(new Set());
  const [imageRetryCount, setImageRetryCount] = useState(new Map());
  const [imageTimeouts, setImageTimeouts] = useState(new Map());

  const getImageTitle = (filename) => {
    if (filename.includes('optic_disc_detection')) return 'Optic Disc Detection';
    if (filename.includes('optic_disc_visualization')) return 'Optic Disc Region';
    if (filename.includes('inner_ring')) return 'Inner Ring Analysis';
    if (filename.includes('outer_ring')) return 'Outer Ring Analysis';
    if (filename.includes('segmentation_mask')) return 'Vessel Segmentation Mask';
    return filename;
  };

  const handleImageLoad = (filename, event) => {
    const img = event.target;
    
    // Clear timeout since image loaded
    const timeoutId = imageTimeouts.get(filename);
    if (timeoutId) {
      clearTimeout(timeoutId);
      setImageTimeouts(prev => {
        const newMap = new Map(prev);
        newMap.delete(filename);
        return newMap;
      });
    }
    
    // Mark image as loaded and remove from loading state
    setImageLoading(prev => {
      const newSet = new Set(prev);
      newSet.delete(filename);
      return newSet;
    });
    setImageErrors(prev => {
      const newSet = new Set(prev);
      newSet.delete(filename);
      return newSet;
    });
    
    // Validate image dimensions to ensure it's complete
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setImageValidated(prev => new Set(prev).add(filename));
    } else {
      // Image has no dimensions, might be incomplete - but don't treat as error immediately
      console.warn(`Image ${filename} loaded but has no dimensions`);
    }
  };

  const handleImageError = (filename) => {
    const retryCount = imageRetryCount.get(filename) || 0;
    
    if (retryCount < 3) {
      // Retry loading the image after a short delay
      setImageRetryCount(prev => new Map(prev).set(filename, retryCount + 1));
      setImageLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(filename);
        return newSet;
      });
      
      // Retry after 2 seconds
      setTimeout(() => {
        setImageLoading(prev => new Set(prev).add(filename));
      }, 2000);
    } else {
      // Max retries reached, mark as error
      setImageLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(filename);
        return newSet;
      });
      setImageErrors(prev => {
        const newSet = new Set(prev);
        newSet.add(filename);
        return newSet;
      });
    }
  };

  const handleImageLoadStart = (filename) => {
    setImageLoading(prev => new Set(prev).add(filename));
    
    // Set a timeout to show the image even if validation doesn't work
    const timeoutId = setTimeout(() => {
      console.log(`Timeout reached for ${filename}, showing image anyway`);
      setImageLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(filename);
        return newSet;
      });
      setImageErrors(prev => {
        const newSet = new Set(prev);
        newSet.delete(filename);
        return newSet;
      });
    }, 5000); // 5 second timeout
    
    setImageTimeouts(prev => new Map(prev).set(filename, timeoutId));
  };

  // Validate image is complete by checking if it loads without errors
  const isImageComplete = (image) => {
    const filename = image?.filename;
    if (!filename) return false;
    return !imageLoading.has(filename) && !imageErrors.has(filename);
  };

  // Check if image should be displayed (only if it's not loading and has no errors)
  const shouldShowImage = (image) => {
    // Show images that are not currently loading and have no errors
    const filename = image?.filename;
    if (!filename) return false;
    return !imageLoading.has(filename) && !imageErrors.has(filename);
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      imageTimeouts.forEach((timeoutId) => {
        clearTimeout(timeoutId);
      });
    };
  }, []);

  if (!imageList || imageList.length === 0) {
    return (
      <div className="text-center text-gray-600 py-8">
        <p>No images available yet.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {imageList.map((image, index) => (
          <div
            key={image?.filename || `image-${index}`}
            className="card overflow-hidden group cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => setSelectedImage(image)}
          >
            <div className="aspect-square bg-gray-100 relative overflow-hidden">
              {image?.filename && imageLoading.has(image.filename) && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                  <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                </div>
              )}
              
              {image?.filename && imageErrors.has(image.filename) ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 text-gray-500">
                  <AlertCircle className="w-8 h-8 mb-2" />
                  <span className="text-sm">Image not ready</span>
                  <span className="text-xs mt-1">Retrying...</span>
                </div>
              ) : shouldShowImage(image) && image?.url ? (
                <img
                  src={image.url}
                  alt={image?.filename || 'Segmentation image'}
                  className="w-full h-full object-cover transition-transform group-hover:scale-110"
                  onLoadStart={() => image?.filename && handleImageLoadStart(image.filename)}
                  onLoad={(e) => image?.filename && handleImageLoad(image.filename, e)}
                  onError={() => image?.filename && handleImageError(image.filename)}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                  <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                </div>
              )}
              
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                <ZoomIn className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1 text-sm">
                    {getImageTitle(image?.filename || 'Unknown')}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {image?.size ? (image.size / 1024).toFixed(2) + ' KB' : 'Size unknown'}
                  </p>
                </div>
                
                {image?.url && (
                  <a
                    href={image.url}
                    download={image?.filename || 'image'}
                    onClick={(e) => e.stopPropagation()}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Download image"
                  >
                    <Download className="w-4 h-4 text-gray-600" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="absolute top-4 right-4 p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
            onClick={() => setSelectedImage(null)}
          >
            <X className="w-6 h-6 text-gray-900" />
          </button>
          
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedImage.url}
              alt={selectedImage.filename}
              className="w-full h-auto rounded-lg shadow-2xl"
            />
            <div className="mt-4 text-center">
              <h3 className="text-xl font-semibold text-white mb-2">
                {getImageTitle(selectedImage.filename)}
              </h3>
              <a
                href={selectedImage.url}
                download={selectedImage.filename}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Download className="w-5 h-5" />
                Download
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ImageGallery;

