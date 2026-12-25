import { useState } from 'react';
import { Upload as UploadIcon } from 'lucide-react';
import MetadataModal from './MetadataModal';
import { transcribeAudio } from '../services/api';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import analytics from '../utils/analytics';

const Uploads = ({ uploads, onFileUpload, onUploadClick }) => {
  const { showNotification } = useNotification();
  const { userRole } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [showMetadataModal, setShowMetadataModal] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [processingFiles, setProcessingFiles] = useState([]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateFile = (file) => {
    const maxSize = 200 * 1024 * 1024;
    const allowedTypes = ['.mp3', '.m4a', '.wav', '.mp4'];
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();

    if (!allowedTypes.includes(fileExtension)) {
      showNotification('Please upload only MP3, M4A, WAV, or MP4 files.', 'warning');
      return false;
    }

    if (file.size > maxSize) {
      showNotification('File size must be less than 200MB.', 'warning');
      return false;
    }

    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0 && validateFile(files[0])) {
      setPendingFile(files[0]);
      setShowMetadataModal(true);
    }
  };

  const handleFileSelect = (e) => {
    analytics({ 'gtm.text': 'Uploads_BrowseFiles' });
    const files = Array.from(e.target.files);
    if (files.length > 0 && validateFile(files[0])) {
      setPendingFile(files[0]);
      setShowMetadataModal(true);
    }
  };

  const handleMetadataSave = async (metadata) => {
    setShowMetadataModal(false);

    const processingId = `temp-${Date.now()}`;
    const processingFile = {
      id: processingId,
      filename: metadata.title,
      date: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'Processing',
    };

    setProcessingFiles(prev => [processingFile, ...prev]);

    try {
      await transcribeAudio(
        pendingFile,
        metadata.title,
        metadata.agenda || '',
        metadata.participants || [],
        metadata.organizationName,
        metadata.location
      );

      setProcessingFiles(prev => prev.filter(f => f.id !== processingId));
      onFileUpload(pendingFile.name, metadata, null);
      setPendingFile(null);
    } catch (error) {
      console.error('Error transcribing audio:', error);
      setProcessingFiles(prev => prev.filter(f => f.id !== processingId));
      showNotification('Failed to transcribe audio. Please try again.', 'error');
    }
  };

  const handleMetadataCancel = () => {
    setShowMetadataModal(false);
    setPendingFile(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Uploads</h3>
        <p className="text-gray-600 text-sm">
          Upload a file to generate a transcript
        </p>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 sm:p-12 mb-6 sm:mb-8 text-center transition-colors ${
          isDragging
            ? 'border-purple-500 bg-purple-50'
            : 'border-gray-300 bg-gray-50'
        }`}
      >
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-full flex items-center justify-center mb-3 sm:mb-4 shadow-sm">
            <UploadIcon size={24} className="text-gray-400 sm:w-8 sm:h-8" />
          </div>
          <p className="text-gray-900 font-medium mb-2 text-sm sm:text-base">
            Browse or drag & drop
          </p>
          <p className="text-gray-600 text-xs sm:text-sm mb-4">
            MP3, M4A, WAV, or MP4 (Max 200MB)
          </p>
          <label className="cursor-pointer">
            <span className="px-4 sm:px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors inline-block text-xs sm:text-sm font-medium">
              Browse Files
            </span>
            <input
              type="file"
              accept=".mp3,.m4a,.wav,.mp4"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div>
        <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
          Uploaded Files
        </h4>
        <div className="space-y-3">
          {processingFiles.map((file) => (
            <div
              key={file.id}
              className="bg-white border border-gray-200 rounded-lg p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin"></div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {file.filename}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {file.date}
                    </div>
                  </div>
                </div>
                <span className="text-xs px-3 py-1 rounded bg-yellow-100 text-yellow-700">
                  {file.status}
                </span>
              </div>
            </div>
          ))}
          {uploads.length > 0 ? (
            uploads.map((upload) => (
              <div
                key={upload.id}
                onClick={() => onUploadClick && onUploadClick(upload)}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {upload.filename}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {upload.date}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-3 py-1 rounded ${
                      upload.status === 'Completed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {upload.status}
                  </span>
                </div>
              </div>
            ))
          ) : processingFiles.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-sm">No recent uploads</p>
            </div>
          ) : null}
        </div>
      </div>

      {showMetadataModal && pendingFile && (
        <MetadataModal
          filename={pendingFile.name}
          onSave={handleMetadataSave}
          onCancel={handleMetadataCancel}
        />
      )}
    </div>
  );
};

export default Uploads;
