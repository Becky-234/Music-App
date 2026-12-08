import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Library, Music2 } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Search', path: '/search', icon: Search },
    { name: 'Library', path: '/library', icon: Library },
  ];

  return (
    <div className="w-64 bg-black h-full flex flex-col p-6 fixed left-0 top-0 bottom-24 z-40">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 mb-8 text-white hover:text-green-500 transition-colors">
        <Music2 className="w-8 h-8" />
        <span className="text-xl font-bold tracking-tight">Music App</span>
      </Link>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-4 text-base font-bold transition-colors ${
                isActive ? 'text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'text-green-500' : ''}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}