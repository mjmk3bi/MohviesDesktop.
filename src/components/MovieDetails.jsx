import React, { useState, useEffect } from 'react';
import { X, Star, Calendar, Clock, Play, Download, Loader } from 'lucide-react';
import tmdb from '../services/tmdb';
import torrentio from '../services/torrentio';
import realDebrid from '../services/realDebrid';
import './MovieDetails.css';

const MovieDetails = ({ movie, onClose }) => {
  const [details, setDetails] = useState(null);
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingStream, setProcessingStream] = useState(null);
  const [streamLink, setStreamLink] = useState(null);

  useEffect(() => {
    loadMovieDetails();
  }, [movie.id]);

  const loadMovieDetails = async () => {
    try {
      setLoading(true);
      const movieDetails = await tmdb.getMovieDetails(movie.id);
      setDetails(movieDetails);

      // Get IMDB ID and fetch streams
      if (movieDetails.external_ids?.imdb_id) {
        const availableStreams = await torrentio.getStreams(movieDetails.external_ids.imdb_id);
        setStreams(availableStreams);
      }
    } catch (error) {
      console.error('Error loading movie details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStreamSelect = async (stream) => {
    try {
      setProcessingStream(stream.infoHash);

      // If stream has a direct RD link, use it immediately
      if (stream.isDirectLink && stream.magnetUri) {
        // Direct RD link from Torrentio
        const filename = stream.title.split('\n')[0] || 'movie.mp4';
        setStreamLink({
          success: true,
          link: stream.magnetUri,
          filename: filename,
          filesize: stream.size,
          cached: true,
          isDirect: true,
        });
        setProcessingStream(null);
        return;
      }

      // Otherwise, process through RD API
      if (!realDebrid.isConfigured()) {
        alert('Please configure your Real-Debrid API key in settings first!');
        setProcessingStream(null);
        return;
      }

      const result = await realDebrid.processStream(stream.magnetUri, stream.infoHash);
      setStreamLink(result);
      setProcessingStream(null);
    } catch (error) {
      console.error('Error processing stream:', error);
      alert('Failed to process stream: ' + error.message);
      setProcessingStream(null);
    }
  };

  const handlePlay = () => {
    if (streamLink) {
      // Try to open with VLC if available
      const { ipcRenderer } = window.require ? window.require('electron') : { ipcRenderer: null };
      ipcRenderer?.send('open-with-player', streamLink.link, 'vlc');
    }
  };

  const handleDownload = () => {
    if (streamLink) {
      const { shell } = window.require ? window.require('electron') : { shell: null };
      shell?.openExternal(streamLink.link);
    }
  };

  if (loading) {
    return (
      <div className="movie-details-overlay">
        <div className="movie-details-modal loading">
          <Loader className="spin" size={48} />
        </div>
      </div>
    );
  }

  if (!details) return null;

  const backdropUrl = tmdb.getBackdropUrl(details.backdrop_path);
  const posterUrl = tmdb.getPosterUrl(details.poster_path);
  const rating = details.vote_average ? details.vote_average.toFixed(1) : 'N/A';
  const runtime = details.runtime ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m` : '';
  const year = details.release_date ? new Date(details.release_date).getFullYear() : '';

  return (
    <div className="movie-details-overlay">
      <div className="movie-details-modal">
        <button className="details-close-btn" onClick={onClose}>
          <X size={24} />
        </button>

        {backdropUrl && (
          <div className="details-backdrop">
            <img src={backdropUrl} alt={details.title} />
            <div className="backdrop-gradient"></div>
          </div>
        )}

        <div className="details-content">
          <div className="details-header">
            {posterUrl && (
              <div className="details-poster">
                <img src={posterUrl} alt={details.title} />
              </div>
            )}

            <div className="details-info">
              <h1 className="details-title">{details.title}</h1>
              <div className="details-meta">
                {year && (
                  <span className="meta-item">
                    <Calendar size={14} />
                    {year}
                  </span>
                )}
                {runtime && (
                  <span className="meta-item">
                    <Clock size={14} />
                    {runtime}
                  </span>
                )}
                {details.vote_average > 0 && (
                  <span className="meta-item rating">
                    <Star size={14} fill="#ffd700" color="#ffd700" />
                    {rating}
                  </span>
                )}
              </div>

              {details.genres && details.genres.length > 0 && (
                <div className="details-genres">
                  {details.genres.map((genre) => (
                    <span key={genre.id} className="genre-tag">
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              <p className="details-overview">{details.overview}</p>
            </div>
          </div>

          {streamLink && (
            <div className="stream-ready">
              <h3>✅ Stream Ready!</h3>
              <p className="stream-filename">{streamLink.filename}</p>
              <p className="stream-info">
                {streamLink.cached ? '⚡ Cached' : '📥 Downloaded'} •
                {(streamLink.filesize / (1024 * 1024 * 1024)).toFixed(2)} GB
              </p>
              <div className="stream-actions">
                <button className="action-btn primary" onClick={handlePlay}>
                  <Play size={18} />
                  Play in VLC
                </button>
                <button className="action-btn" onClick={handleDownload}>
                  <Download size={18} />
                  Download
                </button>
              </div>
            </div>
          )}

          <div className="streams-section">
            <h3>Available Streams</h3>
            {streams.length === 0 ? (
              <p className="no-streams">No streams found for this movie.</p>
            ) : (
              <div className="streams-list">
                {streams.map((stream, index) => (
                  <div key={index} className="stream-item">
                    <div className="stream-info-main">
                      <span className="stream-quality">{stream.quality}</span>
                      <span className="stream-size">{stream.size}</span>
                      <span className="stream-seeders">👤 {stream.seeders}</span>
                      <span className="stream-source">{stream.source}</span>
                    </div>
                    <button
                      className="stream-select-btn"
                      onClick={() => handleStreamSelect(stream)}
                      disabled={processingStream === stream.infoHash}
                    >
                      {processingStream === stream.infoHash ? (
                        <Loader className="spin" size={16} />
                      ) : (
                        'Select'
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
