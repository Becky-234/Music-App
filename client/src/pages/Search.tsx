import { useState, useEffect } from 'react';
import { Search as SearchIcon, Play, Pause } from 'lucide-react';
import { api } from '../lib/api';
import { usePlayerStore } from '../store/playerStore';

// Define the Track type to satisfy TypeScript
interface Track {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl: string | null;
}

// Custom Hook: Delays updating a value until typing has stopped
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const debouncedQuery = useDebounce(query, 500);
  const { playTrack, currentTrack, isPlaying, togglePlay, setQueue } = usePlayerStore();

  useEffect(() => {
    const searchTracks = async () => {
      if (!debouncedQuery) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      try {
        const res = await api.get(`/tracks/search?q=${encodeURIComponent(debouncedQuery)}`);
        setResults(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    searchTracks();
  }, [debouncedQuery]);

  const handlePlay = (track: Track) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      setQueue(results);
      playTrack(track);
    }
  };

  const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000';

  // Helper to resolve image URLs (handles both local /uploads/ and external http links)
  const getImageUrl = (url: string | null) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  };

  return (
    <div className="max-w-4xl mx-auto pb-24">
      <h1 className="text-3xl font-bold mb-6">Search</h1>

      {/* Search Input */}
      <div className="relative mb-8 group">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors w-5 h-5" />
        <input
          type="text"
          placeholder="What do you want to listen to?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full p-4 pl-12 bg-[#18181b] border border-gray-800 rounded-full text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
        />
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="text-gray-400 text-center py-8">Searching...</div>
      ) : results.length > 0 ? (
        <div className="space-y-2">
          <h2 className="text-xl font-bold mb-4">Top Results</h2>
          {results.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const coverUrl = getImageUrl(track.coverUrl);

            return (
              <div 
                key={track.id} 
                className={`group flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-colors ${isCurrent ? 'bg-[#282828]' : 'hover:bg-[#18181b]'}`}
                onClick={() => handlePlay(track)}
              >
                {/* Cover Image */}
                <div className="relative w-12 h-12 shrink-0">
                  {coverUrl ? (
                    <img src={coverUrl} alt="cover" className="w-full h-full object-cover rounded shadow" />
                  ) : (
                    <div className="w-full h-full bg-[#282828] rounded flex items-center justify-center text-gray-500">
                      ♪
                    </div>
                  )}
                  {/* Play overlay */}
                  <div className={`absolute inset-0 bg-black/40 rounded flex items-center justify-center transition-opacity ${isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    {isCurrent && isPlaying ? (
                      <Pause className="text-white w-5 h-5 fill-white" />
                    ) : (
                      <Play className="text-white w-5 h-5 fill-white ml-1" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1 truncate">
                  <p className={`font-bold truncate ${isCurrent ? 'text-green-500' : 'text-white'}`}>{track.title}</p>
                  <p className="text-sm text-gray-400 truncate">{track.artist}</p>
                </div>

                {/* Visual indicator of playing state (Right side) */}
                <div className="text-gray-500 w-6 flex justify-center">
                  {isCurrent && isPlaying ? (
                    <Pause className="w-5 h-5 text-green-500 fill-green-500" />
                  ) : (
                    <Play className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : debouncedQuery ? (
        <div className="text-gray-400 text-center py-12">
          <p className="text-xl mb-2">No results found for "{debouncedQuery}"</p>
          <p className="text-sm">Please make sure your spelling is correct, or try different keywords.</p>
        </div>
      ) : (
        <div className="text-gray-500 text-center py-12">
          <SearchIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="text-xl mb-2">Start typing to search</p>
          <p className="text-sm">Search by track title or artist name.</p>
        </div>
      )}
    </div>
  );
}