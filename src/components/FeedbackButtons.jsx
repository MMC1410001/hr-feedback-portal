import { ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';

const FeedbackButtons = ({ onVoteClick, onFeedbackClick, isDisabled = false, initialVote = null, isSubmitting = false }) => {
  const [selectedVote, setSelectedVote] = useState(initialVote);

  useEffect(() => {
    setSelectedVote(initialVote);
  }, [initialVote]);

  const handleVoteClick = async (vote) => {
    if (isDisabled) return;
    setSelectedVote(vote);
    await onVoteClick(vote);
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => handleVoteClick('upvote')}
        disabled={isDisabled || isSubmitting}
        className={`p-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
          selectedVote === 'upvote'
            ? 'bg-green-50 text-green-600 hover:bg-green-100'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
        }`}
        title="Like"
      >
        <ThumbsUp size={18} />
      </button>

      <button
        onClick={() => handleVoteClick('downvote')}
        disabled={isDisabled || isSubmitting}
        className={`p-2 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
          selectedVote === 'downvote'
            ? 'bg-red-50 text-red-600 hover:bg-red-100'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
        }`}
        title="Dislike"
      >
        <ThumbsDown size={18} />
      </button>

      <button
        onClick={onFeedbackClick}
        disabled={isDisabled || !selectedVote || isSubmitting}
        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        title="Share feedback"
      >
        <MessageSquare size={18} />
      </button>
    </div>
  );
};

export default FeedbackButtons;
