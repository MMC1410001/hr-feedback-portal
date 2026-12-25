import { ArrowLeft, Users, Target, CheckCircle, FileText, Play, Pause, Mail, Copy, Download, Upload, User, Image, Trash2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { getTranscriptById, sendEmail, uploadImages, deleteImage, submitFeedback, getUserFeedback } from '../services/api';
import ReactMarkdown from 'react-markdown';
import EmailModal from './EmailModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import FeedbackButtons from './FeedbackButtons';
import FeedbackModal from './FeedbackModal';
import { useNotification } from '../contexts/NotificationContext';
import analytics from '../utils/analytics';

const MeetingDetail = ({ meeting, onBack }) => {
  const { showNotification } = useNotification();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [transcriptData, setTranscriptData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);
  const [isDeletingImage, setIsDeletingImage] = useState(false);
  const [userFeedback, setUserFeedback] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [currentFeedbackComponent, setCurrentFeedbackComponent] = useState(null);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchTranscript = async () => {
      try {
        setIsLoading(true);
        const data = await getTranscriptById(meeting.id);
        setTranscriptData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching transcript:', error);
        setIsLoading(false);
      }
    };

    const fetchUserFeedback = async () => {
      try {
        const feedback = await getUserFeedback(meeting.id);
        setUserFeedback(feedback);
      } catch (error) {
        console.error('Error fetching user feedback:', error);
      }
    };

    if (meeting.id) {
      fetchTranscript();
      fetchUserFeedback();
    }
  }, [meeting.id]);

  useEffect(() => {
    const audioUrl = transcriptData?.public_url || transcriptData?.signed_url || transcriptData?.gcs_uri;
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });

      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });

      return () => {
        audio.pause();
        audio.removeEventListener('loadedmetadata', () => {});
        audio.removeEventListener('timeupdate', () => {});
        audio.removeEventListener('ended', () => {});
      };
    }
  }, [transcriptData]);

  const togglePlayPause = () => {
    analytics({ 'gtm.text': 'Meetings_PlayButton' });
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (audio) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      audio.currentTime = percentage * duration;
    }
  };

  const parseTimestamp = (timestampStr) => {
    const match = timestampStr.match(/\[(\d+\.?\d*)s\]/);
    if (match) {
      return parseFloat(match[1]);
    }
    return null;
  };

  const handleTranscriptClick = (timestamp) => {
    const audio = audioRef.current;
    if (audio && timestamp !== null) {
      audio.currentTime = timestamp;
      if (!isPlaying) {
        audio.play();
        setIsPlaying(true);
      }
    }
  };

  const parseDetailedTranscript = (transcript) => {
    if (Array.isArray(transcript)) {
      return transcript.map((item) => {
        const match = item.match(/\[(\d+\.?\d*)s\]\s*(Speaker\s*\d+):\s*(.*)/);
        if (match) {
          return {
            timestamp: parseFloat(match[1]),
            speaker: match[2],
            text: match[3],
          };
        }
        return null;
      }).filter(Boolean);
    }
    return [];
  };

  const handleSendEmail = async (emailData) => {
    setIsSendingEmail(true);
    try {
      await sendEmail(meeting.id, emailData.recipients, emailData.subject, emailData.html_content);
      setShowEmailModal(false);
      setIsSendingEmail(false);
      showNotification('Email sent successfully!', 'success');
    } catch (error) {
      console.error('Error sending email:', error);
      setIsSendingEmail(false);
      showNotification('Failed to send email. Please try again.', 'error');
    }
  };

  const handleCancelEmail = () => {
    setShowEmailModal(false);
  };

  const handleUploadImagesClick = () => {
    analytics({ 'gtm.text': 'Meetings_AttachedImage' });
    fileInputRef.current?.click();
  };

  const handleImageFilesChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImages(true);
    try {
      await uploadImages(meeting.id, Array.from(files));
      showNotification(`Successfully uploaded ${files.length} image(s)!`, 'success');

      const updatedData = await getTranscriptById(meeting.id);
      setTranscriptData(updatedData);
      if (updatedData?.images && updatedData.images.length > 0) {
        setActiveTab('images');
      }
    } catch (error) {
      console.error('Error uploading images:', error);
      showNotification('Failed to upload images. Please try again.', 'error');
    } finally {
      setIsUploadingImages(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteImageClick = (imageUrl) => {
    setImageToDelete(imageUrl);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!imageToDelete) return;

    setIsDeletingImage(true);
    try {
      await deleteImage(meeting.id, imageToDelete);
      showNotification('Image deleted successfully!', 'success');

      const updatedData = await getTranscriptById(meeting.id);
      setTranscriptData(updatedData);
      setShowDeleteModal(false);
      setImageToDelete(null);
    } catch (error) {
      console.error('Error deleting image:', error);
      showNotification('Failed to delete image. Please try again.', 'error');
    } finally {
      setIsDeletingImage(false);
    }
  };

  const handleCancelDelete = () => {
    if (!isDeletingImage) {
      setShowDeleteModal(false);
      setImageToDelete(null);
    }
  };

  const handleVoteClick = async (component, vote) => {
    setIsSubmittingFeedback(true);
    try {
      await submitFeedback(meeting.id, component, vote, null);
      showNotification('Vote submitted successfully!', 'success');

      const updatedFeedback = await getUserFeedback(meeting.id);
      setUserFeedback(updatedFeedback);
    } catch (error) {
      console.error('Error submitting vote:', error);
      showNotification('Failed to submit vote. Please try again.', 'error');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleFeedbackClick = (component) => {
    setCurrentFeedbackComponent(component);
    setShowFeedbackModal(true);
  };

  const handleFeedbackSubmit = async (feedbackText) => {
    if (!currentFeedbackComponent) return;

    const component = currentFeedbackComponent === 'mom' ? 'minutes' : currentFeedbackComponent;
    const currentVote = userFeedback?.components?.[component];

    if (!currentVote) return;

    try {
      await submitFeedback(meeting.id, component, currentVote, feedbackText);
      showNotification('Feedback submitted successfully!', 'success');
      setShowFeedbackModal(false);
      setCurrentFeedbackComponent(null);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      showNotification('Failed to submit feedback. Please try again.', 'error');
      throw error;
    }
  };

  const handleCancelFeedback = () => {
    setShowFeedbackModal(false);
    setCurrentFeedbackComponent(null);
  };

  const convertMarkdownToPlainText = (markdown) => {
    let text = markdown;

    text = text.replace(/^#{1,6}\s+/gm, '');

    text = text.replace(/\*\*(.*?)\*\*/g, '$1');
    text = text.replace(/\*(.*?)\*/g, '$1');
    text = text.replace(/__(.*?)__/g, '$1');
    text = text.replace(/_(.*?)_/g, '$1');

    text = text.replace(/^\s*[-*+]\s+/gm, '• ');

    text = text.replace(/^\s*\d+\.\s+/gm, (match) => match);

    text = text.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');

    text = text.replace(/`{1,3}([^`]+)`{1,3}/g, '$1');

    return text;
  };

  const handleCopyMOM = async () => {
    if (!transcriptData?.mom) return;

    try {
      const plainText = convertMarkdownToPlainText(transcriptData.mom);
      await navigator.clipboard.writeText(plainText);
      showNotification('Minutes copied!', 'success');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      showNotification('Failed to copy. Please try again.', 'error');
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={18} className="sm:w-5 sm:h-5" />
          <span className="text-xs sm:text-sm font-medium">Back to Meetings</span>
        </button>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 truncate">
              {meeting.title}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-xs sm:text-sm text-gray-600">{meeting.date}</p>
              {meeting.user_name && (
                <>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
                    <User size={14} />
                    <span>{meeting.user_name}</span>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleUploadImagesClick}
              disabled={isUploadingImages}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploadingImages ? (
                <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Image size={18} />
              )}
              <span className="hidden sm:inline">{isUploadingImages ? 'Uploading...' : 'Attach Image'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageFilesChange}
              className="hidden"
            />
            {transcriptData?.mom && (
              <button
                onClick={() => {
                  analytics({ 'gtm.text': 'Meetings_SendEmail1' });
                  setShowEmailModal(true);
                }}
                disabled={isSendingEmail}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Mail size={18} />
                <span className="hidden sm:inline">Send Email</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="w-full lg:w-1/2 lg:border-r border-gray-200 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            {transcriptData?.agenda && (
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <Target size={18} className="text-purple-600 sm:w-5 sm:h-5" />
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                    Agenda
                  </h3>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg text-xs sm:text-sm text-gray-700">
                  {transcriptData.agenda}
                </div>
              </div>
            )}

            <div className="mb-6 sm:mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Users size={18} className="text-blue-600 sm:w-5 sm:h-5" />
                <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                  Participants
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {isLoading ? (
                  <div className="text-xs sm:text-sm text-gray-500">Loading participants...</div>
                ) : transcriptData?.participants && transcriptData.participants.length > 0 ? (
                  transcriptData.participants.map((participant, index) => {
                    let names = [];
                    try {
                      if (typeof participant === 'string' && participant.startsWith('[')) {
                        names = JSON.parse(participant);
                      } else if (typeof participant === 'string' && participant.includes(',')) {
                        names = participant.split(',').map(n => n.trim());
                      } else {
                        names = [participant];
                      }
                    } catch (e) {
                      names = [participant];
                    }
                    return names.map((name, idx) => (
                      <button
                        key={`${index}-${idx}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(name);
                          showNotification(`Copied "${name}" to clipboard`, 'success');
                          analytics({ 'gtm.text': 'ParticipantTag_Click' });
                        }}
                        className="px-2 sm:px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        {name}
                      </button>
                    ));
                  })
                ) : (
                  <span className="text-xs sm:text-sm text-gray-500">No participants listed</span>
                )}
              </div>
            </div>

            {(meeting.organisation_name || meeting.geography) && (
              <div className="mb-6 sm:mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {meeting.organisation_name && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Organization</h4>
                    <div className="p-3 bg-gray-50 rounded-lg text-xs sm:text-sm text-gray-700">
                      {meeting.organisation_name}
                    </div>
                  </div>
                )}
                {meeting.geography && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Geography</h4>
                    <div className="p-3 bg-gray-50 rounded-lg text-xs sm:text-sm text-gray-700">
                      {meeting.geography}
                    </div>
                  </div>
                )}
              </div>
            )}

            {(transcriptData?.public_url || transcriptData?.signed_url || transcriptData?.gcs_uri) && (
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                    Recording
                  </h3>
                  <a
                    href={transcriptData.public_url || transcriptData.signed_url || transcriptData.gcs_uri}
                    download
                    onClick={() => analytics({ 'gtm.text': 'Meetings_Download' })}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    <Download size={16} />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-4 mb-3">
                    <button
                      onClick={togglePlayPause}
                      className="w-10 h-10 flex items-center justify-center bg-purple-600 text-white rounded-full hover:bg-purple-700"
                    >
                      {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                    </button>
                    <div className="flex-1">
                      <div
                        className="h-2 bg-gray-200 rounded-full cursor-pointer"
                        onClick={handleSeek}
                      >
                        <div
                          className="h-full bg-purple-600 rounded-full"
                          style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600 mt-1">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-6 sm:mb-8">
              <div className="border-b border-gray-200 mb-4">
                <nav className="flex justify-between items-center">
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        analytics({ 'gtm.text': 'Mettings_Summary' });
                        setActiveTab('summary');
                      }}
                      className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                        activeTab === 'summary'
                          ? 'border-purple-600 text-purple-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <FileText size={16} />
                        <span>Summary</span>
                      </div>
                    </button>
                  {transcriptData?.mom && (
                    <button
                      onClick={() => {
                        analytics({ 'gtm.text': 'Meetings_Minutes' });
                        setActiveTab('mom');
                      }}
                      className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                        activeTab === 'mom'
                          ? 'border-purple-600 text-purple-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <FileText size={16} />
                        <span>Minutes</span>
                      </div>
                    </button>
                  )}
                  {transcriptData?.actions && (
                    <button
                      onClick={() => {
                        analytics({ 'gtm.text': 'Meetings_Actions' });
                        setActiveTab('actions');
                      }}
                      className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                        activeTab === 'actions'
                          ? 'border-purple-600 text-purple-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <CheckCircle size={16} />
                        <span>Actions</span>
                      </div>
                    </button>
                  )}
                    {transcriptData?.images && transcriptData.images.length > 0 && (
                      <button
                        onClick={() => {
                          analytics({ 'gtm.text': 'Meetings_Images' });
                          setActiveTab('images');
                        }}
                        className={`px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                          activeTab === 'images'
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Image size={16} />
                          <span>Images</span>
                        </div>
                      </button>
                    )}
                  </div>

                  {!isLoading && (activeTab === 'summary' || activeTab === 'mom' || activeTab === 'actions') && (
                    <div className="pb-2">
                      <FeedbackButtons
                        onVoteClick={(vote) =>
                          handleVoteClick(activeTab === 'mom' ? 'minutes' : activeTab, vote)
                        }
                        onFeedbackClick={() => handleFeedbackClick(activeTab)}
                        isDisabled={
                          (activeTab === 'summary' && !transcriptData?.summary) ||
                          (activeTab === 'mom' && !transcriptData?.mom) ||
                          (activeTab === 'actions' && !transcriptData?.actions)
                        }
                        initialVote={
                          userFeedback?.components?.[activeTab === 'mom' ? 'minutes' : activeTab] || null
                        }
                        isSubmitting={isSubmittingFeedback}
                      />
                    </div>
                  )}
                </nav>
              </div>

              {transcriptData?.mom && activeTab === 'mom' && (
                <div className="mb-4">
                  <button
                    onClick={handleCopyMOM}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                    title="Copy as plain text"
                  >
                    <Copy size={16} />
                    <span>Copy Minutes</span>
                  </button>
                </div>
              )}

              <div className="p-3 sm:p-4 bg-gray-50 rounded-lg text-xs sm:text-sm text-gray-700 prose prose-sm max-w-none">
                {isLoading ? (
                  <div className="flex items-center gap-2 text-gray-500">
                    <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs sm:text-sm">Loading...</span>
                  </div>
                ) : (
                  <>
                    {activeTab === 'summary' && (
                      transcriptData?.summary ? (
                        <ReactMarkdown>{transcriptData.summary}</ReactMarkdown>
                      ) : (
                        'No summary available'
                      )
                    )}
                    {activeTab === 'mom' && (
                      transcriptData?.mom ? (
                        <ReactMarkdown>{transcriptData.mom}</ReactMarkdown>
                      ) : (
                        'No minutes available'
                      )
                    )}
                    {activeTab === 'actions' && (
                      transcriptData?.actions ? (
                        <ReactMarkdown>{transcriptData.actions}</ReactMarkdown>
                      ) : (
                        'No actions available'
                      )
                    )}
                      {activeTab === 'images' && (
                        transcriptData?.images && transcriptData.images.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {transcriptData.images.map((imageUrl, index) => (
                              <div key={index} className="relative group">
                                <img
                                  src={imageUrl}
                                  alt={`Meeting image ${index + 1}`}
                                  className="w-full h-auto rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                                  onClick={() => window.open(imageUrl, '_blank')}
                                />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteImageClick(imageUrl);
                                  }}
                                  className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                                  title="Delete image"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          'No images available'
                        )
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/2 bg-gray-50 overflow-auto border-t lg:border-t-0 border-gray-200">
          <div className="p-4 sm:p-6 lg:p-8">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
              Transcript
            </h3>
            <div className="space-y-2 sm:space-y-3">
              {isLoading ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs sm:text-sm">Loading transcript...</span>
                </div>
              ) : transcriptData?.detailed_transcript ? (
                parseDetailedTranscript(transcriptData.detailed_transcript).length > 0 ? (
                  parseDetailedTranscript(transcriptData.detailed_transcript).map((item, index) => (
                    <div
                      key={index}
                      onClick={() => handleTranscriptClick(item.timestamp)}
                      className="p-3 sm:p-4 bg-white rounded-lg border border-gray-200 hover:border-purple-300 hover:shadow-sm cursor-pointer transition-all"
                    >
                      <div className="flex items-start gap-2 sm:gap-3">
                        <div className="flex-shrink-0">
                          <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">
                            {formatTime(item.timestamp)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-gray-900 mb-1">
                            {item.speaker}
                          </div>
                          <div className="text-xs sm:text-sm text-gray-700 break-words">
                            {item.text}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs sm:text-sm text-gray-500">
                    No transcript available
                  </p>
                )
              ) : (
                <p className="text-xs sm:text-sm text-gray-500">
                  No transcript available
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showEmailModal && (
        <EmailModal
          onSave={handleSendEmail}
          onCancel={handleCancelEmail}
          momContent={transcriptData?.mom || ''}
          meetingTitle={meeting.title}
        />
      )}

      {showDeleteModal && (
        <DeleteConfirmModal
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          isDeleting={isDeletingImage}
        />
      )}

      {showFeedbackModal && (
        <FeedbackModal
          onSave={handleFeedbackSubmit}
          onCancel={handleCancelFeedback}
          currentVote={
            userFeedback?.components?.[currentFeedbackComponent === 'mom' ? 'minutes' : currentFeedbackComponent]
          }
        />
      )}
    </div>
  );
};

export default MeetingDetail;
