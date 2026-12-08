import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Library, Music2 } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
}

export default function Sidebar({ isOpen }: SidebarProps) {
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Search', path: '/search', icon: Search },
    { name: 'Library', path: '/library', icon: Library },
  ];

  return (
    <div 
      className={`bg-black h-full flex flex-col py-6 fixed left-0 top-0 bottom-24 z-40 transition-all duration-300 ease-in-out ${
        isOpen ? 'w-64 px-6' : 'w-20 px-4 items-center'
      }`}
    >
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 mb-10 text-white hover:text-green-500 transition-colors overflow-hidden">
        <Music2 className="w-8 h-8 min-w-[32px]" />
        {isOpen && <span className="text-xl font-bold tracking-tight whitespace-nowrap">Music App</span>}
      </Link>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-6 w-full">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-4 text-base font-bold transition-colors w-full ${
                isOpen ? 'justify-start' : 'justify-center'
              } ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'}`}
              title={!isOpen ? item.name : undefined}
            >
              <Icon className={`w-6 h-6 min-w-[24px] ${isActive ? 'text-green-500' : ''}`} />
              {isOpen && <span className="whitespace-nowrap">{item.name}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}