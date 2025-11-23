import React, { useState, useEffect } from 'react';
import { Search, Settings as SettingsIcon, TrendingUp, Star, Loader } from 'lucide-react';
import TitleBar from './components/TitleBar';
import Settings from './components/Settings';
import MovieCard from './components/MovieCard';
import MovieDetails from './components/MovieDetails';
import tmdb from './services/tmdb';
import realDebrid from './services/realDebrid';
import './App.css';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [activeTab, setActiveTab] = useState('trending'); // trending, popular, search

  useEffect(() => {
    // Initialize with trending movies
    loadTrending();

    // Real-Debrid API key is pre-configured in the service
    // But also check localStorage for custom keys
    const rdKey = localStorage.getItem('rd_api_key');
    if (rdKey) {
      realDebrid.setApiKey(rdKey);
    }
  }, []);

  const loadTrending = async () => {
    try {
      setLoading(true);
      setActiveTab('trending');
      const response = await tmdb.getTrendingMovies();
      setMovies(response.results);
    } catch (error) {
      console.error('Error loading trending movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPopular = async () => {
    try {
      setLoading(true);
      setActiveTab('popular');
      const response = await tmdb.getPopularMovies();
      setMovies(response.results);
    } catch (error) {
      console.error('Error loading popular movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setLoading(true);
      setActiveTab('search');
      const response = await tmdb.searchMovies(searchQuery);
      setMovies(response.results);
    } catch (error) {
      console.error('Error searching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <TitleBar />

      <div className="app-header">
        <form className="search-bar" onSubmit={handleSearch}>
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search for movies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <button className="settings-button" onClick={() => setShowSettings(true)}>
          <SettingsIcon size={20} />
        </button>
      </div>

      <div className="app-nav">
        <button
          className={`nav-button ${activeTab === 'trending' ? 'active' : ''}`}
          onClick={loadTrending}
        >
          <TrendingUp size={18} />
          Trending
        </button>
        <button
          className={`nav-button ${activeTab === 'popular' ? 'active' : ''}`}
          onClick={loadPopular}
        >
          <Star size={18} />
          Popular
        </button>
      </div>

      <div className="app-content">
        {loading ? (
          <div className="loading-state">
            <Loader className="spin" size={48} />
            <p>Loading movies...</p>
          </div>
        ) : movies.length === 0 ? (
          <div className="empty-state">
            <Search size={64} opacity={0.3} />
            <p>No movies found</p>
            <small>Try searching for something else</small>
          </div>
        ) : (
          <div className="movies-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onClick={setSelectedMovie}
              />
            ))}
          </div>
        )}
      </div>

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {selectedMovie && (
        <MovieDetails
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
}

export default App;
