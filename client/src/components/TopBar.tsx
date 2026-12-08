import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import { useAuthStore } from '../store/authStore';

interface TopBarProps {
  toggleSidebar: () => void;
}

export default function TopBar({ toggleSidebar }: TopBarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const confirmLogout = () => {
    logout();
    setIsLogoutModalOpen(false);
    navigate('/auth');
  };

  return (
    <>
      <header className="h-20 bg-[#0e0e10] flex items-center justify-between px-6 sticky top-0 z-30">
        {/* Left side: Toggle Button */}
        <button 
          onClick={toggleSidebar} 
          className="p-2 text-gray-400 hover:text-white hover:bg-[#18181b] rounded-full transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Right side: User Profile */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="flex items-center gap-2 bg-[#18181b] px-4 py-2 rounded-full border border-gray-800">
                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-black font-bold text-xs">
                  {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-300 hidden sm:block">{user.name || user.email}</span>
              </div>
              
              <button 
                onClick={() => setIsLogoutModalOpen(true)} 
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                title="Log out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          ) : (
            <Link to="/auth" className="bg-white text-black px-6 py-2 rounded-full font-bold hover:scale-105 transition-transform">
              Log In
            </Link>
          )}
        </div>
      </header>

      <ConfirmModal
        isOpen={isLogoutModalOpen}
        title="Log out of Music App?"
        message="You will need to log back in to upload tracks and manage your playlists."
        onConfirm={confirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
      />
    </>
  );
}