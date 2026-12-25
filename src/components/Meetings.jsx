import { useState, useMemo } from 'react';
import { MoreVertical, ExternalLink, Share2, Link2, Filter } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { COUNTRIES } from '../data/countries';

const Meetings = ({ meetings, onMeetingClick }) => {
  const { showNotification } = useNotification();
  const { userRole } = useAuth();
  const [openMenuId, setOpenMenuId] = useState(null);
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedGeography, setSelectedGeography] = useState('');

  const handleMenuClick = (e, meetingId) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === meetingId ? null : meetingId);
  };

  const handleOpen = (e, meeting) => {
    e.stopPropagation();
    setOpenMenuId(null);
    if (meeting.status === 'Completed') {
      onMeetingClick(meeting);
    }
  };

  const handleShare = (e, meeting) => {
    e.stopPropagation();
    setOpenMenuId(null);
    if (navigator.share) {
      navigator.share({
        title: meeting.title,
        text: `Check out this meeting: ${meeting.title}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      showNotification('Share functionality not supported on this browser', 'info');
    }
  };

  const handleCopyLink = (e, meeting) => {
    e.stopPropagation();
    setOpenMenuId(null);
    const link = `${window.location.origin}/#meeting-${meeting.id}`;
    navigator.clipboard.writeText(link).then(() => {
      showNotification('Link copied to clipboard!', 'success');
    });
  };

  const filteredAndSortedMeetings = useMemo(() => {
    let filtered = [...meetings];

    if (selectedGeography) {
      filtered = filtered.filter(
        (meeting) => meeting.geography === selectedGeography
      );
    }

    filtered.sort((a, b) => {
      if (sortOrder === 'oldest') {
        return a.createdAt - b.createdAt;
      } else {
        return b.createdAt - a.createdAt;
      }
    });

    return filtered;
  }, [meetings, selectedGeography, sortOrder]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">Meetings</h3>
        <p className="text-gray-600 text-sm">All your recorded meetings</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={18} className="text-gray-600" />
          <h4 className="font-medium text-gray-900">Filters</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Geography
            </label>
            <select
              value={selectedGeography}
              onChange={(e) => setSelectedGeography(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Geographies</option>
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {filteredAndSortedMeetings.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
            <p className="text-gray-500">No meetings found matching the selected filters.</p>
            <button
              onClick={() => {
                setSortOrder('newest');
                setSelectedGeography('');
              }}
              className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          filteredAndSortedMeetings.map((meeting) => (
            <div
              key={meeting.id}
              onClick={() => onMeetingClick(meeting)}
              className={`bg-white border border-gray-200 rounded-lg p-4 sm:p-6 transition-shadow relative ${
                meeting.status === 'Completed'
                  ? 'hover:shadow-md cursor-pointer'
                  : 'opacity-60 cursor-not-allowed'
              }`}
            >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <span className="text-gray-600 text-xs sm:text-sm font-medium">
                    {meeting.title.charAt(0)}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 truncate">
                    {meeting.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                    <span className="text-xs sm:text-sm">{meeting.date}</span>
                    {meeting.duration && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-xs sm:text-sm text-gray-500">
                          {meeting.duration}
                        </span>
                      </>
                    )}
                    {userRole === 'admin' && meeting.user_name && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-xs sm:text-sm text-gray-500">
                          {meeting.user_name}
                        </span>
                      </>
                    )}
                    {meeting.geography && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-xs sm:text-sm text-gray-500">
                          {meeting.geography}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-2">
                    <span
                      className={`px-2 py-1 rounded text-xs inline-block ${
                        meeting.status === 'Completed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {meeting.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative ml-2 flex-shrink-0">
                <button
                  onClick={(e) => handleMenuClick(e, meeting.id)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <MoreVertical size={18} className="sm:w-5 sm:h-5" />
                </button>

                {openMenuId === meeting.id && (
                  <div className="absolute right-0 mt-2 w-44 sm:w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                    <button
                      onClick={(e) => handleOpen(e, meeting)}
                      disabled={meeting.status !== 'Completed'}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm rounded-t-lg ${
                        meeting.status === 'Completed'
                          ? 'text-gray-700 hover:bg-gray-50 cursor-pointer'
                          : 'text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <ExternalLink size={16} />
                      Open
                    </button>
                    <button
                      onClick={(e) => handleShare(e, meeting)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Share2 size={16} />
                      Share
                    </button>
                    <button
                      onClick={(e) => handleCopyLink(e, meeting)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-b-lg"
                    >
                      <Link2 size={16} />
                      Copy Link
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Meetings;
