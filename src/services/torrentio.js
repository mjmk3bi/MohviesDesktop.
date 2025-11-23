import axios from 'axios';

const TORRENTIO_BASE_URL = 'https://torrentio.strem.fun';

class TorrentioService {
  constructor() {
    this.baseUrl = TORRENTIO_BASE_URL;
  }

  // Get available streams for a movie using IMDB ID
  async getStreams(imdbId, type = 'movie') {
    try {
      // Torrentio endpoint format: /sort=qualitysize|qualityfilter=other,scenegroup/stream/{type}/{imdb_id}.json
      const endpoint = `${this.baseUrl}/sort=qualitysize/stream/${type}/${imdbId}.json`;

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
      const magnetUri = stream.url || `magnet:?xt=urn:btih:${infoHash}`;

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
