import { Mic, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import analytics from '../utils/analytics';

const Header = ({ onNewRecording, onToggleMobileMenu }) => {
  const { user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getFirstName = () => {
    if (user?.displayName) {
      return user.displayName.split(' ')[0];
    }
    return 'User';
  };

  const getInitials = () => {
    if (user?.displayName) {
      const names = user.displayName.split(' ');
      if (names.length >= 2) {
        return `${names[0][0]}${names[1][0]}`.toUpperCase();
      }
      return names[0][0].toUpperCase();
    }
    return 'U';
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-8 h-16 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden text-gray-700 hover:text-gray-900"
        >
          <Menu size={24} />
        </button>
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
            <span className="hidden sm:inline">{getGreeting()}, {getFirstName()}</span>
            <span className="sm:hidden">Acmevoice</span>
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={() => {
            analytics({ 'gtm.text': 'Header_NewRecording' });
            onNewRecording();
          }}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Mic size={18} />
          <span className="hidden sm:inline text-sm font-medium">New Recording</span>
        </button>

        {user?.photoURL ? (
          <img
            src={user.photoURL}
            alt={user.displayName || 'User'}
            className="hidden sm:flex w-10 h-10 rounded-full object-cover border-2 border-gray-200"
          />
        ) : (
          <div className="hidden sm:flex w-10 h-10 rounded-full bg-gray-200 items-center justify-center">
            <span className="text-gray-600 text-sm font-medium">{getInitials()}</span>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
