import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import Auth from './pages/Auth';
import AudioPlayer from './components/AudioPlayer';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0e0e10] text-white flex">
        
        {/* Sidebar - Hidden on mobile */}
        <div className="hidden md:block">
          <Sidebar isOpen={isSidebarOpen} />
        </div>

        {/* Main Content Area - Flex-1 ensures it fills remaining space */}
        <div 
          className={`flex-1 flex flex-col min-h-screen pb-24 transition-all duration-300 ease-in-out ${
            isSidebarOpen ? 'md:ml-64' : 'md:ml-20'
          }`}
        >
          <TopBar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          
          <main className="flex-1 p-6 md:p-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/library" element={<Library />} />
              <Route path="/auth" element={<Auth />} />
            </Routes>
          </main>
        </div>

        <AudioPlayer />
      </div>
    </BrowserRouter>
  );
}