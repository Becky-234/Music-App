import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';
import { usePlaylistStore } from '../store/playlistStore';

interface Track {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl: string | null;
}

interface Playlist {
  id: string;
  name: string;
  tracks: { track: Track }[];
}

export default function Library() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  
  const user = useAuthStore((state) => state.user);
  const { playTrack, setQueue, currentTrack, isPlaying, togglePlay } = usePlayerStore();
  const { playlists, fetchPlaylists, createPlaylist, addTrackToPlaylist } = usePlaylistStore();

  const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000';

  // Helper to resolve image URLs (handles both local /uploads/ and external http links)
  const getImageUrl = (url: string | null) => {
    if (!url) return null;
    return url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await api.get('/tracks');
        setTracks(res.data);
        setQueue(res.data);
      } catch (err) {
        console.error(err);
      }
      if (user) fetchPlaylists();
    };
    loadData();
  }, [user, setQueue, fetchPlaylists]);

  const refreshTracks = async () => {
    try {
      const res = await api.get('/tracks');
      setTracks(res.data);
      setQueue(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('audio', file);
    formData.append('title', title);
    formData.append('artist', artist);
    if (coverFile) formData.append('cover', coverFile);
    
    try {
      await api.post('/tracks/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null); setTitle(''); setArtist(''); setCoverFile(null);
      refreshTracks(); 
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName);
    setNewPlaylistName('');
  };

  const handlePlayPlaylist = (playlist: Playlist) => {
    if (playlist.tracks.length === 0) return;
    const playlistTracks = playlist.tracks.map((pt) => pt.track);
    setQueue(playlistTracks);
    playTrack(playlistTracks[0]);
  };

  return (
    <div className="max-w-7xl mx-auto pb-24 flex flex-col md:flex-row gap-8">
      
      {/* LEFT SIDEBAR: PLAYLISTS & UPLOAD */}
      <div className="w-full md:w-1/3 space-y-8">
        
        {/* Upload Form */}
        {user && (
          <div className="bg-[#18181b] p-6 rounded-xl border border-gray-800 shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-white">Upload a Track</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <input type="text" placeholder="Track Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 bg-black border border-gray-700 rounded-lg focus:outline-none focus:border-green-500 text-sm" required />
              <input type="text" placeholder="Artist Name" value={artist} onChange={(e) => setArtist(e.target.value)} className="w-full p-2.5 bg-black border border-gray-700 rounded-lg focus:outline-none focus:border-green-500 text-sm" required />
              
              <div className="space-y-1">
                <label className="block text-xs text-gray-400 font-medium">Audio File</label>
                <input type="file" accept="audio/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:font-semibold file:bg-green-500 file:text-black hover:file:bg-green-400 cursor-pointer" required />
              </div>
              
              <div className="space-y-1">
                <label className="block text-xs text-gray-400 font-medium">Cover Image (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="block w-full text-xs text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:font-semibold file:bg-gray-700 file:text-white hover:file:bg-gray-600 cursor-pointer" />
              </div>

              <button type="submit" disabled={isUploading} className="w-full bg-green-500 text-black font-bold py-2.5 rounded-lg hover:bg-green-400 disabled:opacity-50 transition-colors text-sm mt-2">
                {isUploading ? 'Uploading...' : 'Upload Track'}
              </button>
            </form>
          </div>
        )}

        {/* Playlists */}
        {user && (
          <div className="bg-[#18181b] p-6 rounded-xl border border-gray-800 shadow-lg md:sticky md:top-8">
            <h2 className="text-xl font-bold mb-4 text-white">Your Playlists</h2>
            
            <form onSubmit={handleCreatePlaylist} className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="New playlist name"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                className="flex-1 p-2 bg-black border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-green-500"
              />
              <button type="submit" className="bg-white text-black font-bold px-4 rounded-lg hover:bg-gray-200 text-sm transition-colors">
                Create
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {playlists.map((pl) => (
                <div 
                  key={pl.id} 
                  className="p-3 bg-black rounded-lg border border-gray-800 hover:border-green-500 cursor-pointer transition-colors group"
                  onClick={() => handlePlayPlaylist(pl)}
                >
                  <p className="font-bold text-sm text-white group-hover:text-green-500 truncate">{pl.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{pl.tracks.length} tracks</p>
                </div>
              ))}
              {playlists.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No playlists yet. Create one above!</p>}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT MAIN AREA: TRACK LIST */}
      <div className="w-full md:w-2/3">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">Library</h1>
          <span className="text-sm text-gray-400 bg-[#18181b] px-3 py-1 rounded-full border border-gray-800">
            {tracks.length} Tracks
          </span>
        </div>

        <div className="space-y-1">
          {tracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const coverUrl = getImageUrl(track.coverUrl);

            return (
              <div 
                key={track.id} 
                className={`group flex items-center justify-between p-3 rounded-lg transition-colors ${isCurrent ? 'bg-[#282828]' : 'hover:bg-[#18181b]'}`}
              >
                {/* Track Info (Click to Play) */}
                <div 
                  className="flex items-center gap-4 flex-1 cursor-pointer overflow-hidden"
                  onClick={() => isCurrent ? togglePlay() : playTrack(track)}
                >
                  <div className="relative w-12 h-12 shrink-0">
                    {coverUrl ? (
                      <img src={coverUrl} alt="cover" className="w-full h-full object-cover rounded-md shadow" />
                    ) : (
                      <div className="w-full h-full bg-[#282828] rounded-md flex items-center justify-center text-gray-500">♪</div>
                    )}
                    
                    {/* Play icon overlay on hover */}
                    <div className={`absolute inset-0 bg-black/40 rounded-md flex items-center justify-center transition-opacity ${isCurrent && isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                       <span className="text-white text-lg">{isCurrent && isPlaying ? '⏸' : '▶'}</span>
                    </div>
                  </div>
                  
                  <div className="truncate">
                    <p className={`font-bold text-base truncate ${isCurrent ? 'text-green-500' : 'text-white'}`}>
                      {track.title}
                    </p>
                    <p className="text-sm text-gray-400 truncate">{track.artist}</p>
                  </div>
                </div>
                
                {/* Add to Playlist Dropdown */}
                {user && playlists.length > 0 && (
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity mr-2">
                    <select 
                      onChange={(e) => {
                        if (e.target.value) {
                          addTrackToPlaylist(e.target.value, track.id);
                          e.target.value = ""; // Reset dropdown
                        }
                      }}
                      className="bg-black border border-gray-700 text-xs p-1.5 rounded-md focus:outline-none focus:border-green-500 cursor-pointer text-gray-300"
                    >
                      <option value="">Add to...</option>
                      {playlists.map((pl) => (
                        <option key={pl.id} value={pl.id}>{pl.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            );
          })}
          {tracks.length === 0 && (
             <div className="text-center py-12 bg-[#18181b] rounded-xl border border-gray-800 border-dashed">
               <p className="text-gray-400">Your library is empty.</p>
               <p className="text-sm text-gray-500">Upload a track to get started.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}