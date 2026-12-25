import { useState, useMemo } from 'react';
import { Calendar, CheckSquare, Clock, Mail, Filter, ArrowUpDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { COUNTRIES } from '../data/countries';
import analytics from '../utils/analytics';

const Home = ({ meetings, uploads, onMeetingClick }) => {
  const { userRole } = useAuth();
  const { showNotification } = useNotification();
  const [sortOrder, setSortOrder] = useState('newest');
  const [selectedGeography, setSelectedGeography] = useState('');
  const [selectedOrganisation, setSelectedOrganisation] = useState('');
  const [selectedCreator, setSelectedCreator] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const uniqueCreators = useMemo(() => {
    const creators = meetings
      .map(m => m.user_name)
      .filter(creator => creator && creator.trim() !== '');
    return [...new Set(creators)].sort();
  }, [meetings]);

  const uniqueOrganisations = useMemo(() => {
    const orgs = meetings
      .map(m => m.organisation_name)
      .filter(org => org && org.trim() !== '');
    return [...new Set(orgs)].sort();
  }, [meetings]);

  const uniqueGeographies = useMemo(() => {
    const geos = meetings
      .map(m => m.geography)
      .filter(geo => geo && geo.trim() !== '');
    return [...new Set(geos)].sort();
  }, [meetings]);

  const filteredAndSortedMeetings = useMemo(() => {
    let filtered = [...meetings];

    if (startDate || endDate) {
      filtered = filtered.filter(m => {
        const meetingDate = new Date(m.createdAt);
        meetingDate.setHours(0, 0, 0, 0);
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;

        if (start) start.setHours(0, 0, 0, 0);
        if (end) end.setHours(0, 0, 0, 0);

        if (start && end) {
          return meetingDate >= start && meetingDate <= end;
        } else if (start) {
          return meetingDate >= start;
        } else if (end) {
          return meetingDate <= end;
        }
        return true;
      });
    }

    if (selectedGeography) {
      filtered = filtered.filter(
        (meeting) => meeting.geography === selectedGeography
      );
    }

    if (selectedCreator) {
      filtered = filtered.filter(
        (meeting) => meeting.user_name === selectedCreator
      );
    }

    if (selectedOrganisation) {
      filtered = filtered.filter(
        (meeting) => meeting.organisation_name === selectedOrganisation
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
  }, [meetings, selectedGeography, selectedOrganisation, selectedCreator, sortOrder, startDate, endDate]);

  const completedMeetings = filteredAndSortedMeetings.filter((m) => m.status === 'Completed').length;

  const totalMinutes = filteredAndSortedMeetings.reduce((sum, m) => {
    const duration = m.duration_minutes || 0;
    return sum + duration;
  }, 0);

  const avgMeetingDuration = completedMeetings > 0
    ? Math.round(totalMinutes / completedMeetings)
    : 0;

  const mailsSent = filteredAndSortedMeetings.filter((m) => m.mail_sent === true).length;

  const kpis = [
    {
      label: 'Meetings',
      value: completedMeetings,
      icon: Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Minutes Processed',
      value: Math.round(totalMinutes),
      icon: Clock,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      label: 'Avg Meeting Duration',
      value: `${avgMeetingDuration}m`,
      icon: CheckSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Mails Sent',
      value: mailsSent,
      icon: Mail,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow text-center"
            >
              <div className="flex justify-center mb-3 sm:mb-4">
                <div className={`${kpi.bgColor} ${kpi.color} p-2 sm:p-3 rounded-lg`}>
                  <Icon size={20} className="sm:w-6 sm:h-6" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-1">
                {kpi.value}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-600" />
            <h4 className="font-medium text-gray-900">Filters</h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                analytics({ 'gtm.text': 'Filters_Sort' });
                setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest');
              }}
              className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title={sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
            >
              <ArrowUpDown size={16} className="text-gray-600" />
              <span className="text-sm text-gray-700">
                {sortOrder === 'newest' ? 'Newest' : 'Oldest'}
              </span>
            </button>
            <button
              onClick={() => {
                analytics({ 'gtm.text': 'Filters_ClearFilters' });
                setSortOrder('newest');
                setSelectedGeography('');
                setSelectedOrganisation('');
                setSelectedCreator('');
                setStartDate('');
                setEndDate('');
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                analytics({ 'gtm.text': 'Filters_StartDate' });
                const newStartDate = e.target.value;
                setStartDate(newStartDate);
                if (!newStartDate) {
                  setEndDate('');
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                analytics({ 'gtm.text': 'Filters_EndDate' });
                setEndDate(e.target.value);
              }}
              min={startDate || undefined}
              disabled={!startDate}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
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
              {uniqueGeographies.map((geo) => (
                <option key={geo} value={geo}>
                  {geo}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organisation
            </label>
            <select
              value={selectedOrganisation}
              onChange={(e) => setSelectedOrganisation(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Organisations</option>
              {uniqueOrganisations.map((org) => (
                <option key={org} value={org}>
                  {org}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Created By
            </label>
            <select
              value={selectedCreator}
              onChange={(e) => setSelectedCreator(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Users</option>
              {uniqueCreators.map((creator) => (
                <option key={creator} value={creator}>
                  {creator}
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
              <div className="flex items-start justify-between gap-4">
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
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-600">
                      <span className="text-xs sm:text-sm">{meeting.date}</span>
                      {meeting.user_name && (
                        <span className="text-xs sm:text-sm text-gray-500">
                          by {meeting.user_name}
                        </span>
                      )}
                      {meeting.geography && (
                        <span className="text-xs sm:text-sm text-gray-500">
                          📍 {meeting.geography}
                        </span>
                      )}
                      {meeting.organisation_name && (
                        <span className="text-xs sm:text-sm text-gray-500">
                          🏢 {meeting.organisation_name}
                        </span>
                      )}
                      {meeting.duration_minutes && (
                        <span className="text-xs sm:text-sm text-gray-500">
                          ⏱️ {parseFloat(meeting.duration_minutes).toFixed(2)}m
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {userRole === 'admin' && (
                  <span
                    className={`px-2 py-1 rounded text-xs inline-block h-fit ${
                      meeting.status === 'Completed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {meeting.status}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Home;
