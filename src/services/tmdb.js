import axios from 'axios';

const TMDB_API_KEY = 'YOUR_TMDB_API_KEY'; // Users will need to add their own key
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

class TMDBService {
  constructor() {
    this.api = axios.create({
      baseURL: TMDB_BASE_URL,
      params: {
        api_key: TMDB_API_KEY,
      },
    });
  }

  // Search for movies
  async searchMovies(query, page = 1) {
    try {
      const response = await this.api.get('/search/movie', {
        params: { query, page },
      });
      return response.data;
    } catch (error) {
      console.error('TMDB search error:', error);
      throw error;
    }
  }

  // Get movie details with external IDs (including IMDB ID)
  async getMovieDetails(movieId) {
    try {
      const [details, externalIds, credits] = await Promise.all([
        this.api.get(`/movie/${movieId}`),
        this.api.get(`/movie/${movieId}/external_ids`),
        this.api.get(`/movie/${movieId}/credits`),
      ]);

      return {
        ...details.data,
        external_ids: externalIds.data,
        credits: credits.data,
      };
    } catch (error) {
      console.error('TMDB details error:', error);
      throw error;
    }
  }

  // Get popular movies
  async getPopularMovies(page = 1) {
    try {
      const response = await this.api.get('/movie/popular', {
        params: { page },
      });
      return response.data;
    } catch (error) {
      console.error('TMDB popular movies error:', error);
      throw error;
    }
  }

  // Get trending movies
  async getTrendingMovies(timeWindow = 'week') {
    try {
      const response = await this.api.get(`/trending/movie/${timeWindow}`);
      return response.data;
    } catch (error) {
      console.error('TMDB trending movies error:', error);
      throw error;
    }
  }

  // Helper to get image URLs
  getImageUrl(path, size = 'w500') {
    if (!path) return null;
    return `${TMDB_IMAGE_BASE}/${size}${path}`;
  }

  getPosterUrl(path) {
    return this.getImageUrl(path, 'w500');
  }

  getBackdropUrl(path) {
    return this.getImageUrl(path, 'original');
  }
}

export default new TMDBService();
