import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import MetadataModal from './MetadataModal';
import { transcribeAudio } from '../services/api';
import { useNotification } from '../contexts/NotificationContext';
import analytics from '../utils/analytics';

const NewRecording = ({ onSave, onCancel }) => {
  const { showNotification } = useNotification();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [time, setTime] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [showMetadataModal, setShowMetadataModal] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [meetingMetadata, setMeetingMetadata] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recordedBlobRef = useRef(null);

  useEffect(() => {
    let interval;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    analytics({ 'gtm.text': 'StartRecording' });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(blob);

        stream.getTracks().forEach(track => track.stop());

        recordedBlobRef.current = blob;
        setRecordedAudioUrl(audioUrl);
        setShowMetadataModal(true);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      showNotification('Could not access microphone. Please check permissions.', 'error');
    }
  };

  const handlePauseResume = () => {
    if (mediaRecorderRef.current) {
      if (isPaused) {
        analytics({ 'gtm.text': 'ResumeRecording' });
        mediaRecorderRef.current.resume();
        setIsPaused(false);
      } else {
        analytics({ 'gtm.text': 'PauseRecording' });
        mediaRecorderRef.current.pause();
        setIsPaused(true);
      }
    }
  };

  const handleStop = () => {
    analytics({ 'gtm.text': 'StopRecording' });
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const handleMetadataSave = async (metadata) => {
    analytics({ 'gtm.text': 'MeetingData_Save&Process' });
    setMeetingMetadata(metadata);
    setShowMetadataModal(false);
    setIsProcessing(true);

    try {
      const audioFile = new File([recordedBlobRef.current], 'recording.wav', { type: 'audio/wav' });

      await transcribeAudio(
        audioFile,
        metadata.title,
        metadata.agenda || '',
        metadata.participants || [],
        metadata.organizationName,
        metadata.location
      );

      setIsProcessing(false);
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        onSave(metadata.title, recordedAudioUrl, metadata);
      }, 2000);
    } catch (error) {
      console.error('Error transcribing audio:', error);
      setIsProcessing(false);
      showNotification('Failed to transcribe audio. Please try again.', 'error');
    }
  };

  const handleMetadataCancel = () => {
    analytics({ 'gtm.text': 'MeetingData_Cancel' });
    setShowMetadataModal(false);
    onCancel();
  };

  return (
    <>
      {!showMetadataModal && (
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 lg:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">
                  New Recording
                </h3>
                <button
                  onClick={onCancel}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={20} className="sm:w-6 sm:h-6" />
                </button>
              </div>

              <div className="mb-6 sm:mb-8 text-center">
                <div className="text-4xl sm:text-5xl lg:text-6xl font-mono font-semibold text-gray-900 mb-2">
                  {formatTime(time)}
                </div>
                {isRecording && (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-xs sm:text-sm text-gray-600">{isPaused ? 'Paused' : 'Recording...'}</span>
                  </div>
                )}
              </div>

              {!isRecording ? (
                <button
                  onClick={handleStart}
                  disabled={isProcessing}
                  className="w-full py-3 sm:py-4 rounded-lg text-sm sm:text-base font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Start Recording
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handlePauseResume}
                    disabled={isProcessing}
                    className="flex-1 py-3 sm:py-4 rounded-lg text-sm sm:text-base font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-yellow-600 hover:bg-yellow-700 text-white"
                  >
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    onClick={handleStop}
                    disabled={isProcessing}
                    className="flex-1 py-3 sm:py-4 rounded-lg text-sm sm:text-base font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-600 hover:bg-red-700 text-white"
                  >
                    Stop Recording
                  </button>
                </div>
              )}

              {isProcessing && (
                <div className="mt-4 text-center">
                  <div className="inline-flex items-center gap-2 text-purple-600">
                    <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs sm:text-sm font-medium">Processing your recording...</span>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 bg-green-600 text-white px-4 py-3 sm:px-6 sm:py-4 rounded-lg shadow-lg flex items-center gap-3">
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span className="text-sm sm:text-base font-medium">Recording saved</span>
        </div>
      )}

      {showMetadataModal && (
        <MetadataModal
          filename="recording.webm"
          onSave={handleMetadataSave}
          onCancel={handleMetadataCancel}
        />
      )}
    </>
  );
};

export default NewRecording;
