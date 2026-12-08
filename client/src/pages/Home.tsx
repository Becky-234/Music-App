import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';

interface Track {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl: string | null;
}

export default function Home() {
  const [status, setStatus] = useState('Checking...');
  const [tracks, setTracks] = useState<Track[]>([]);
  
  const user = useAuthStore((state) => state.user);
  const { playTrack, setQueue } = usePlayerStore();

  useEffect(() => {
    // 1. Check backend health
    api.get('/health')
      .then((res) => setStatus(res.data.message))
      .catch(() => setStatus('Failed to connect to backend ❌'));

    // 2. Fetch tracks for the featured section
    const fetchTracks = async () => {
      try {
        const res = await api.get('/tracks');
        setTracks(res.data);
      } catch (err) {
        console.error("Failed to fetch tracks", err);
      }
    };
    fetchTracks();
  }, []);

  const handlePlay = (track: Track, index: number) => {
    // When clicking a featured track, set the whole list as the queue
    setQueue(tracks);
    playTrack(track);
  };

  const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000';

  // Get a random greeting based on the time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="max-w-6xl mx-auto pb-24">
      
      {/* HERO SECTION */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-green-900 via-[#18181b] to-black p-8 md:p-12 mb-10 border border-gray-800">
        <div className="relative z-10">
          <p className="text-green-400 font-bold tracking-wider uppercase text-sm mb-2">
            {getGreeting()}{user ? `, ${user.name || 'Music Lover'}` : ''}
          </p>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 text-white">
            Your music,<br /> your rules.
          </h1>
          <p className="text-gray-300 max-w-lg mb-6">
            Welcome to your personal streaming platform. Discover new tracks, build playlists, and listen anywhere.
          </p>
          {!user && (
            <a href="/auth" className="inline-block bg-white text-black font-bold py-3 px-8 rounded-full hover:scale-105 transition-transform">
              Get Started
            </a>
          )}
        </div>
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-green-500 rounded-full blur-[120px] opacity-20"></div>
      </div>

      {/* FEATURED TRACKS SECTION */}
      <div>
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">
            Featured Tracks
          </h2>
        </div>

        {tracks.length === 0 ? (
          <p className="text-gray-400">No tracks available yet. Go to your Library to upload some!</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {tracks.map((track, index) => (
              <div 
                key={track.id}
                onClick={() => handlePlay(track, index)}
                className="bg-[#18181b] p-4 rounded-lg hover:bg-[#282828] transition-colors cursor-pointer group relative"
              >
                {/* Cover Image */}
                <div className="relative aspect-square mb-4 shadow-lg">
                  {track.coverUrl ? (
                    <img 
                      src={track.coverUrl.startsWith('http') ? track.coverUrl : `${API_BASE_URL}${track.coverUrl}`} 
                      alt={track.title} 
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#282828] rounded-md flex items-center justify-center text-4xl text-gray-600">
                      ♪
                    </div>
                  )}
                  
                  {/* Floating Play Button (appears on hover) */}
                  <button className="absolute bottom-2 right-2 bg-green-500 text-black w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    ▶
                  </button>
                </div>

                {/* Track Info */}
                <h3 className="font-bold text-white truncate">{track.title}</h3>
                <p className="text-sm text-gray-400 truncate">{track.artist}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BACKEND STATUS (Hidden at the bottom) */}
      <div className="mt-16 flex justify-center">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className={`w-2 h-2 rounded-full ${status.includes('Failed') ? 'bg-red-500' : 'bg-green-500'}`}></span>
          <span>API: {status}</span>
        </div>
      </div>

    </div>
  );
}