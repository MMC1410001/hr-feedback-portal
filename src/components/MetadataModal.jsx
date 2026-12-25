import { useState } from 'react';
import { X } from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import analytics from '../utils/analytics';

const MetadataModal = ({ filename, onSave, onCancel }) => {
  const [metadata, setMetadata] = useState({
    title: '',
    organizationName: '',
    location: '',
    agenda: '',
    participants: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      title: metadata.title,
      organizationName: metadata.organizationName,
      location: metadata.location,
      agenda: metadata.agenda,
      participants: metadata.participants.split(',').map(p => p.trim()).filter(p => p),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <h3 className="text-xl font-semibold text-gray-900">
            Meeting Metadata
          </h3>
          <button
            onClick={() => {
              analytics({ 'gtm.text': 'Uploads_Cancel' });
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
                Meeting Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={metadata.title}
                onChange={(e) =>
                  setMetadata({ ...metadata, title: e.target.value })
                }
                placeholder="Enter meeting title..."
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Organization Name
              </label>
              <input
                type="text"
                value={metadata.organizationName}
                onChange={(e) =>
                  setMetadata({ ...metadata, organizationName: e.target.value })
                }
                placeholder="Enter organization name..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location/Geography
              </label>
              <select
                value={metadata.location}
                onChange={(e) =>
                  setMetadata({ ...metadata, location: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">Select a country...</option>
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agenda
              </label>
              <textarea
                value={metadata.agenda}
                onChange={(e) =>
                  setMetadata({ ...metadata, agenda: e.target.value })
                }
                placeholder="What is this meeting about?"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Participants
              </label>
              <input
                type="text"
                value={metadata.participants}
                onChange={(e) =>
                  setMetadata({ ...metadata, participants: e.target.value })
                }
                placeholder="Enter names separated by commas (e.g., John, Sarah, Mike)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Separate multiple participants with commas
              </p>
            </div>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              type="button"
              onClick={() => {
                analytics({ 'gtm.text': 'Uploads_Cancel' });
                onCancel();
              }}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={() => analytics({ 'gtm.text': 'Uploads_Save&Process' })}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Save & Process
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MetadataModal;
