import { Home, TrendingUp, Upload, Shield, LogOut, Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import analytics from '../utils/analytics';

const Sidebar = ({ activeTab, onTabChange, isMobileMenuOpen, onCloseMobileMenu, onLogout }) => {
  const { userRole } = useAuth();
  const isDev = import.meta.env.VITE_API_BASE_URL?.includes('dev-api');
  const logoSrc = isDev ? '/AcmevoiceLogo.png' : '/acmehealth logo.png';

  const baseMenuItems = [
    { id: 'home', label: 'Meetings', icon: Home },
    { id: 'uploads', label: 'Uploads', icon: Upload },
  ];

  const adminMenuItems = [
    { id: 'signals', label: 'Signals', icon: TrendingUp },
    { id: 'balance', label: 'Credits', icon: Wallet },
    { id: 'roleManagement', label: 'Role Management', icon: Shield },
  ];

  const menuItems = userRole === 'admin'
    ? [...baseMenuItems.slice(0, 2), ...adminMenuItems, ...baseMenuItems.slice(2)]
    : baseMenuItems;

  const handleTabClick = (id) => {
    if (id === 'home') {
      analytics({ 'gtm.text': 'Homepage_Meetings' });
    } else if (id === 'uploads') {
      analytics({ 'gtm.text': 'Homepage_Uploads' });
    } else if (id === 'signals') {
      analytics({ 'gtm.text': 'Homepage_Signals' });
    } else if (id === 'balance') {
      analytics({ 'gtm.text': 'Homepage_Credits' });
    } else if (id === 'roleManagement') {
      analytics({ 'gtm.text': 'Homepage_RoleManagement' });
    }
    onTabChange(id);
    onCloseMobileMenu && onCloseMobileMenu();
  };

  return (
    <>
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onCloseMobileMenu}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50
        w-64 bg-white border-r border-gray-200 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="px-6 py-4 h-16 flex items-center border-b border-gray-200">
          <img
            src={logoSrc}
            alt={isDev ? 'Acmevoice' : 'Acmehealth Laboratories'}
            className="h-10 cursor-pointer"
            onClick={() => {
              analytics({ 'gtm.text': isDev ? 'Homepage_AcmevoiceLogo' : 'Homepage_AcmehealthLogo' });
              onTabChange('home');
              onCloseMobileMenu && onCloseMobileMenu();
            }}
          />
        </div>

        <nav className="flex-1 p-4 flex flex-col">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleTabClick(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-purple-50 text-purple-600 border border-purple-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                analytics({ 'gtm.text': 'Homepage_LogOut' });
                onLogout();
                onCloseMobileMenu && onCloseMobileMenu();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
