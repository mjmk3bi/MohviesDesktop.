import axios from 'axios';

// Torrentio with Real-Debrid configuration
const TORRENTIO_CONFIG = 'providers=yts,eztv,rarbg,1337x,thepiratebay,kickasstorrents,torrentgalaxy,magnetdl,horriblesubs,nyaasi,tokyotosho,anidex%7Crealdebrid=LYWAV2AOL742Q4D7K6OY3VSH32VYUNBVNUYBMHZCSZKUHBTVWS6A';
const TORRENTIO_BASE_URL = 'https://torrentio.strem.fun';

class TorrentioService {
  constructor() {
    this.baseUrl = TORRENTIO_BASE_URL;
    this.config = TORRENTIO_CONFIG;
  }

  // Get available streams for a movie using IMDB ID
  async getStreams(imdbId, type = 'movie') {
    try {
      // Torrentio endpoint with Real-Debrid enabled
      const endpoint = `${this.baseUrl}/${this.config}/stream/${type}/${imdbId}.json`;

      const response = await axios.get(endpoint, {
        timeout: 10000,
      });

      if (!response.data || !response.data.streams) {
        return [];
      }

      return this.parseStreams(response.data.streams);
    } catch (error) {
      console.error('Torrentio error:', error);
      return [];
    }
  }

  // Parse and organize stream data
  parseStreams(streams) {
    return streams.map(stream => {
      const title = stream.title || stream.name || '';
      const infoHash = stream.infoHash;

      // Check if this is a direct RD link (from RD-configured Torrentio)
      const isDirectLink = stream.url && (
        stream.url.includes('real-debrid.com') ||
        stream.url.startsWith('http')
      );

      const magnetUri = stream.url || `magnet:?xt=urn:btih:${infoHash}`;
      const externalUrl = stream.externalUrl || null;

      // Parse quality, size, and seeders from title
      const qualityMatch = title.match(/\b(2160p|4K|1080p|720p|480p)\b/i);
      const sizeMatch = title.match(/💾\s*([\d.]+\s*GB)/i);
      const seedersMatch = title.match(/👤\s*(\d+)/);
      const sourceMatch = title.match(/⚙️\s*([^\n]+)/);

      return {
        title: title,
        quality: qualityMatch ? qualityMatch[1] : 'Unknown',
        size: sizeMatch ? sizeMatch[1] : 'N/A',
        seeders: seedersMatch ? parseInt(seedersMatch[1]) : 0,
        source: sourceMatch ? sourceMatch[1].trim() : 'Unknown',
        magnetUri: magnetUri,
        infoHash: infoHash,
        isDirectLink: isDirectLink,
        externalUrl: externalUrl,
        raw: stream,
      };
    }).sort((a, b) => {
      // Sort by quality then seeders
      const qualityOrder = { '2160p': 4, '4K': 4, '1080p': 3, '720p': 2, '480p': 1 };
      const qualityDiff = (qualityOrder[b.quality] || 0) - (qualityOrder[a.quality] || 0);
      if (qualityDiff !== 0) return qualityDiff;
      return b.seeders - a.seeders;
    });
  }

  // Extract info hash from magnet URI
  extractInfoHash(magnetUri) {
    const match = magnetUri.match(/btih:([a-fA-F0-9]{40})/i);
    return match ? match[1] : null;
  }
}

export default new TorrentioService();
