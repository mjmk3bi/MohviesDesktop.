// Configuration file for API keys and settings
// Users should update this with their own API keys

export const config = {
  tmdb: {
    // Get your API key from: https://www.themoviedb.org/settings/api
    apiKey: localStorage.getItem('tmdb_api_key') || '',
  },
  realDebrid: {
    // Get your API key from: https://real-debrid.com/apitoken
    apiKey: localStorage.getItem('rd_api_key') || '',
  },
  torrentio: {
    // Torrentio endpoint (default works fine)
    baseUrl: 'https://torrentio.strem.fun',
  },
};

export default config;
