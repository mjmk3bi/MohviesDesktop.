import React from 'react';
import { Star } from 'lucide-react';
import tmdb from '../services/tmdb';
import './MovieCard.css';

const MovieCard = ({ movie, onClick }) => {
  const posterUrl = tmdb.getPosterUrl(movie.poster_path);
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : '';

  return (
    <div className="movie-card" onClick={() => onClick(movie)}>
      <div className="movie-poster">
        {posterUrl ? (
          <img src={posterUrl} alt={movie.title} loading="lazy" />
        ) : (
          <div className="poster-placeholder">
            <span>No Image</span>
          </div>
        )}
        <div className="movie-overlay">
          <button className="play-button">View Details</button>
        </div>
      </div>
      <div className="movie-info">
        <h3 className="movie-title">{movie.title}</h3>
        <div className="movie-meta">
          <span className="movie-year">{year}</span>
          {movie.vote_average > 0 && (
            <span className="movie-rating">
              <Star size={12} fill="#ffd700" color="#ffd700" />
              {rating}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
