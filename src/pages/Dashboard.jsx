import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Home from '../components/Home';
import Uploads from '../components/Uploads';
import Settings from '../components/Settings';
import NewRecording from '../components/NewRecording';
import MeetingDetail from '../components/MeetingDetail';
import RoleManagement from '../components/RoleManagement';
import Balance from '../components/Balance';
import { getAllTranscripts } from '../services/api';
import { useNotification } from '../contexts/NotificationContext';

const Dashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showNotification } = useNotification();
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setIsLoading(true);
        const transcripts = await getAllTranscripts();

        const formattedMeetings = transcripts
          .map(transcript => ({
            id: transcript._id,
            title: transcript.title || 'Untitled Meeting',
            date: new Date(transcript.created_at).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            createdAt: new Date(transcript.created_at),
            status: transcript.status || 'Pending',
            agenda: transcript.agenda,
            participants: transcript.participants || [],
            user_name: transcript.email || transcript.user_name || null,
            organisation_name: transcript.organisation_name || null,
            duration_minutes: transcript.duration_minutes || 0,
            mail_sent: transcript.mail_sent || false,
            geography: transcript.geography || null,
          }));

        setMeetings(formattedMeetings);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching meetings:', error);
        showNotification(
          error.message || 'Failed to load meetings. Please try again later.',
          'error'
        );
        setIsLoading(false);
      }
    };

    fetchMeetings();
  }, [showNotification]);

  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/' || path === '/home') return 'home';
    if (path.startsWith('/signals')) return 'signals';
    if (path.startsWith('/balance')) return 'balance';
    if (path.startsWith('/uploads')) return 'uploads';
    if (path.startsWith('/settings')) return 'settings';
    if (path.startsWith('/role-management')) return 'roleManagement';
    if (path.startsWith('/new-recording')) return 'home';
    return 'home';
  };

  const handleNewRecording = async () => {
    try {
      const transcripts = await getAllTranscripts();
      const formattedMeetings = transcripts
        .map(transcript => ({
          id: transcript._id,
          title: transcript.title || 'Untitled Meeting',
          date: new Date(transcript.created_at).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          createdAt: new Date(transcript.created_at),
          status: transcript.status || 'Pending',
          agenda: transcript.agenda,
          participants: transcript.participants || [],
          user_name: transcript.email || transcript.user_name || null,
          organisation_name: transcript.organisation_name || null,
          duration_minutes: transcript.duration_minutes || 0,
          mail_sent: transcript.mail_sent || false,
          geography: transcript.geography || null,
        }))
        .sort((a, b) => b.createdAt - a.createdAt);
      setMeetings(formattedMeetings);
    } catch (error) {
      console.error('Error refreshing meetings:', error);
      showNotification(
        'Failed to refresh meetings. Please try again.',
        'error'
      );
    }
  };

  const handleMeetingClick = (meeting) => {
    if (meeting.status !== 'Completed') {
      return;
    }
    setSelectedMeeting(meeting);
    navigate(`/meetings/${meeting.id}`);
  };

  const handleBackFromMeeting = () => {
    setSelectedMeeting(null);
    navigate('/');
  };

  const handleTabChange = (tab) => {
    setSelectedMeeting(null);
    const routes = {
      home: '/',
      signals: '/signals',
      balance: '/balance',
      uploads: '/uploads',
      settings: '/settings',
      roleManagement: '/role-management'
    };
    navigate(routes[tab] || '/');
  };

  const handleFileUpload = async () => {
    try {
      const transcripts = await getAllTranscripts();
      const formattedMeetings = transcripts
        .map(transcript => ({
          id: transcript._id,
          title: transcript.title || 'Untitled Meeting',
          date: new Date(transcript.created_at).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          createdAt: new Date(transcript.created_at),
          status: transcript.status || 'Pending',
          agenda: transcript.agenda,
          participants: transcript.participants || [],
          created_by: transcript.email || transcript.created_by || null,
        }))
        .sort((a, b) => b.createdAt - a.createdAt);
      setMeetings(formattedMeetings);
    } catch (error) {
      console.error('Error refreshing meetings:', error);
    }
  };

  const handleUploadClick = (meeting) => {
    handleMeetingClick(meeting);
  };

  const getRecentUploads = () => {
    return [...meetings]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 3)
      .map(meeting => ({
        id: meeting.id,
        filename: meeting.title,
        date: meeting.date,
        status: meeting.status,
        meetingId: meeting.id,
      }));
  };

  return (
    <div className="min-h-screen bg-white">
      <Sidebar
        activeTab={getActiveTab()}
        onTabChange={handleTabChange}
        isMobileMenuOpen={isMobileMenuOpen}
        onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
        onLogout={onLogout}
      />
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <Header
          onNewRecording={() => navigate('/new-recording')}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        />
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Home meetings={meetings} uploads={getRecentUploads()} onMeetingClick={handleMeetingClick} />} />
            <Route path="/home" element={<Home meetings={meetings} uploads={getRecentUploads()} onMeetingClick={handleMeetingClick} />} />
            <Route
              path="/meetings/:id"
              element={
                selectedMeeting ? (
                  <MeetingDetail meeting={selectedMeeting} onBack={handleBackFromMeeting} />
                ) : (
                  <Home meetings={meetings} uploads={getRecentUploads()} onMeetingClick={handleMeetingClick} />
                )
              }
            />
            <Route
              path="/signals"
              element={
                <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-full">
                  <div className="text-center max-w-md">
                    <div className="mb-6">
                      <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 bg-purple-50 rounded-full mb-4">
                        <TrendingUp className="w-10 h-10 sm:w-12 sm:h-12 text-purple-600" />
                      </div>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Signals</h2>
                    <p className="text-base sm:text-lg text-gray-600 mb-2">Coming Soon</p>
                    <p className="text-sm text-gray-500">
                      We're working on bringing you powerful insights and analytics.
                    </p>
                  </div>
                </div>
              }
            />
            <Route path="/uploads" element={<Uploads uploads={getRecentUploads()} onFileUpload={handleFileUpload} onUploadClick={handleUploadClick} />} />
            <Route path="/balance" element={<Balance />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/role-management" element={<RoleManagement />} />
            <Route
              path="/new-recording"
              element={
                <NewRecording
                  onSave={() => {
                    handleNewRecording();
                    navigate('/');
                  }}
                  onCancel={() => navigate('/')}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
