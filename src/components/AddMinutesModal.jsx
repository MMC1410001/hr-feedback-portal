import { useState } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { addMinutes } from '../services/api';
import { useNotification } from '../contexts/NotificationContext';
import analytics from '../utils/analytics';

const AddMinutesModal = ({ onClose, onSuccess }) => {
  const { showNotification } = useNotification();
  const [minutes, setMinutes] = useState(100);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleIncrement = () => {
    setMinutes(prev => prev + 100);
  };

  const handleDecrement = () => {
    if (minutes > 100) {
      setMinutes(prev => prev - 100);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!description.trim()) {
      showNotification('Please provide a description', 'warning');
      return;
    }

    try {
      setIsSubmitting(true);
      await addMinutes(minutes, description);
      onSuccess();
    } catch (error) {
      console.error('Error adding minutes:', error);
      showNotification('Failed to submit minutes request', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Add Minutes Request</h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minutes
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={isSubmitting || minutes <= 100}
                className="flex items-center justify-center w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
              >
                <Minus size={20} className="text-gray-600" />
              </button>
              <div className="flex-1 text-center">
                <span className="text-2xl font-semibold text-gray-900">{minutes}</span>
                <span className="text-sm text-gray-500 ml-2">minutes</span>
              </div>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={isSubmitting}
                className="flex items-center justify-center w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={20} className="text-gray-600" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              rows={4}
              placeholder="Provide a reason for this request..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                analytics({ 'gtm.text': 'Credits_Cancel' });
                onClose();
              }}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={() => analytics({ 'gtm.text': 'Credits_SubmitRequest' })}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMinutesModal;
