import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { Upload, Image as ImageIcon, X, CheckCircle, Loader } from 'lucide-react';

const ImageUpload = ({ onImageUpload, uploadedImage, isUploading }) => {
  const [dragActive, setDragActive] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    onImageUpload(file);
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple: false,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-300 mb-2">
        Genesis Artwork *
      </label>
      
      {!uploadedImage ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
            isDragActive || dragActive
              ? 'border-indigo-400 bg-indigo-500/10 backdrop-blur-sm'
              : 'border-white/20 hover:border-white/30 hover:bg-white/5'
          } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input {...getInputProps()} />
          
          <div className="space-y-4">
            {isUploading ? (
              <>
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Loader className="w-8 h-8 text-white animate-spin" />
                </div>
                <div className="text-indigo-400 font-medium">Uploading your genesis artwork...</div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                <div>
                  <p className="text-lg font-medium text-white mb-2">
                    Drop your genesis artwork here
                  </p>
                  <p className="text-sm text-gray-400">
                    or click to select • JPG, PNG, GIF, WebP • Max 10MB
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Image Preview */}
          <div className="relative bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <img
              src={uploadedImage.preview}
              alt="Genesis NFT Preview"
              className="w-full max-h-96 object-contain rounded-lg"
            />
            <button
              onClick={() => onImageUpload(null)}
              className="absolute top-6 right-6 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 transition-colors duration-200 shadow-lg"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* File Info */}
          <div className="bg-emerald-600/10 border border-emerald-600/20 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <div className="flex-1">
                <p className="text-emerald-400 font-medium">{uploadedImage.name}</p>
                <p className="text-emerald-300 text-sm">
                  {(uploadedImage.size / (1024 * 1024)).toFixed(2)} MB • Ready for minting
                </p>
              </div>
            </div>
          </div>

          {/* Change Image Button */}
          <button
            {...getRootProps()}
            className="w-full bg-white/5 backdrop-blur-sm hover:bg-white/10 text-white px-4 py-3 rounded-xl transition-all duration-200 border border-white/10 hover:border-white/20 flex items-center justify-center space-x-2"
          >
            <input {...getInputProps()} />
            <ImageIcon className="w-4 h-4" />
            <span>Change Artwork</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;