import { useState, useMemo, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { marked } from 'marked';
import ReactMarkdown from 'react-markdown';
import { useNotification } from '../contexts/NotificationContext';
import analytics from '../utils/analytics';

const EmailModal = ({ onSave, onCancel, momContent, meetingTitle }) => {
  const { showNotification } = useNotification();
  const [recipients, setRecipients] = useState(['']);
  const [subject, setSubject] = useState('');
  const [editableMom, setEditableMom] = useState('');
  const [emailErrors, setEmailErrors] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const extractedTitle = useMemo(() => {
    if (!momContent) return meetingTitle || '';

    const meetingTitleMatch = momContent.match(/Meeting Title:\s*(.+?)(?:\n|$)/i);
    if (meetingTitleMatch && meetingTitleMatch[1]) {
      return meetingTitleMatch[1].trim();
    }

    const lines = momContent.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('# ')) {
        return trimmed.replace(/^#\s+/, '');
      }
      if (trimmed.startsWith('## ')) {
        return trimmed.replace(/^##\s+/, '');
      }
    }

    return meetingTitle || '';
  }, [momContent, meetingTitle]);

  const htmlContent = useMemo(() => {
    if (!editableMom) return '';
    return marked(editableMom);
  }, [editableMom]);

  useEffect(() => {
    if (momContent) {
      setEditableMom(momContent);
    }
  }, [momContent]);

  useEffect(() => {
    if (extractedTitle) {
      setSubject(`Minutes of Meeting: ${extractedTitle}`);
    }
  }, [extractedTitle]);

  const validateEmail = (email) => {
    if (!email.trim()) {
      return '';
    }
    const emailRegex = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  const handleAddRecipient = () => {
    analytics({ 'gtm.text': 'SendEmail_AddRecipent' });
    setRecipients([...recipients, '']);
    setEmailErrors([...emailErrors, '']);
  };

  const handleRemoveRecipient = (index) => {
    if (recipients.length > 1) {
      const updated = recipients.filter((_, i) => i !== index);
      const updatedErrors = emailErrors.filter((_, i) => i !== index);
      setRecipients(updated);
      setEmailErrors(updatedErrors);
    }
  };

  const handleRecipientChange = (index, value) => {
    const updated = [...recipients];
    updated[index] = value;
    setRecipients(updated);

    const updatedErrors = [...emailErrors];
    updatedErrors[index] = '';
    setEmailErrors(updatedErrors);
  };

  const handleEmailBlur = (index) => {
    const email = recipients[index];
    const error = validateEmail(email);
    const updatedErrors = [...emailErrors];
    updatedErrors[index] = error;
    setEmailErrors(updatedErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSending) return;

    const filledRecipients = recipients.filter(email => email.trim() !== '');

    if (filledRecipients.length === 0) {
      showNotification('Please add at least one recipient email address.', 'warning');
      return;
    }

    const errors = filledRecipients.map(email => validateEmail(email));
    const hasErrors = errors.some(error => error !== '');

    if (hasErrors) {
      const updatedErrors = recipients.map((email, index) =>
        email.trim() !== '' ? validateEmail(email) : ''
      );
      setEmailErrors(updatedErrors);
      showNotification('Please fix invalid email addresses before sending.', 'error');
      return;
    }

    if (!subject.trim()) {
      showNotification('Please enter a subject.', 'warning');
      return;
    }

    setIsSending(true);
    try {
      await onSave({
        recipients: filledRecipients,
        subject: subject.trim(),
        html_content: htmlContent || '',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <h3 className="text-xl font-semibold text-gray-900">
            Send Email
          </h3>
          <button
            onClick={() => {
              analytics({ 'gtm.text': 'SendEmail_Cancel' });
              onCancel();
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipients <span className="text-red-500">*</span>
              </label>
              <div className="space-y-3">
                {recipients.map((recipient, index) => (
                  <div key={index}>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={recipient}
                          onChange={(e) => handleRecipientChange(index, e.target.value)}
                          onBlur={() => handleEmailBlur(index)}
                          placeholder="Enter email address..."
                          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                            emailErrors[index]
                              ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                              : 'border-gray-300 focus:ring-purple-500 focus:border-transparent'
                          }`}
                        />
                        {emailErrors[index] && (
                          <p className="text-red-500 text-xs mt-1">{emailErrors[index]}</p>
                        )}
                      </div>
                      {recipients.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRecipient(index)}
                          className="px-3 py-3 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddRecipient}
                className="mt-2 flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                <Plus size={16} />
                Add Another Recipient
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter email subject..."
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minutes of Meeting (MoM)
              </label>
              <textarea
                value={editableMom}
                onChange={(e) => setEditableMom(e.target.value)}
                placeholder="Enter meeting minutes..."
                rows={10}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                You can edit the content. Markdown formatting is supported and will be converted to HTML in the email.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preview
              </label>
              <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg max-h-64 overflow-auto">
                <div className="text-sm text-gray-700 prose prose-sm max-w-none">
                  {editableMom ? (
                    <ReactMarkdown>{editableMom}</ReactMarkdown>
                  ) : (
                    <span className="text-gray-400">No content to preview</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              type="button"
              onClick={() => {
                analytics({ 'gtm.text': 'SendEmail_Cancel' });
                onCancel();
              }}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={() => analytics({ 'gtm.text': 'Meetings_SendEmail2' })}
              disabled={isSending}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? 'Sending...' : 'Send Email'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmailModal;
