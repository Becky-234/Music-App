import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Search from './pages/Search';
import Library from './pages/Library';
import Auth from './pages/Auth';
import AudioPlayer from './components/AudioPlayer';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0e0e10] text-white flex">
        
        {/* Sidebar (Hidden on mobile, visible on medium screens) */}
        <div className="hidden md:block">
          <Sidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 md:ml-64 flex flex-col min-h-screen pb-24">
          <TopBar />
          
          <main className="flex-1 p-6 md:p-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/library" element={<Library />} />
              <Route path="/auth" element={<Auth />} />
            </Routes>
          </main>
        </div>

        {/* Global Audio Player */}
        <AudioPlayer />
      </div>
    </BrowserRouter>
  );
}