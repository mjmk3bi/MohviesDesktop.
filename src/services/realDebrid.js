import axios from 'axios';

const RD_API_BASE = 'https://api.real-debrid.com/rest/1.0';
const RD_API_KEY = 'LYWAV2AOL742Q4D7K6OY3VSH32VYUNBVNUYBMHZCSZKUHBTVWS6A';

class RealDebridService {
  constructor() {
    this.apiKey = RD_API_KEY;
    this.api = axios.create({
      baseURL: RD_API_BASE,
      headers: {
        Authorization: `Bearer ${RD_API_KEY}`,
      },
    });
  }

  // Set API key
  setApiKey(apiKey) {
    this.apiKey = apiKey;
    this.api = axios.create({
      baseURL: RD_API_BASE,
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });
  }

  // Check if API key is set
  isConfigured() {
    return !!this.apiKey;
  }

  // Test API key validity
  async testApiKey() {
    if (!this.api) return false;
    try {
      await this.api.get('/user');
      return true;
    } catch (error) {
      console.error('Real-Debrid API key test failed:', error);
      return false;
    }
  }

  // Get user info
  async getUserInfo() {
    if (!this.api) throw new Error('API key not set');
    try {
      const response = await this.api.get('/user');
      return response.data;
    } catch (error) {
      console.error('Real-Debrid user info error:', error);
      throw error;
    }
  }

  // Check if torrent is cached
  async checkCache(infoHash) {
    if (!this.api) throw new Error('API key not set');
    try {
      const response = await this.api.get('/torrents/instantAvailability/' + infoHash);
      return response.data;
    } catch (error) {
      console.error('Real-Debrid cache check error:', error);
      return {};
    }
  }

  // Add magnet to Real-Debrid
  async addMagnet(magnetUri) {
    if (!this.api) throw new Error('API key not set');
    try {
      const response = await this.api.post('/torrents/addMagnet',
        `magnet=${encodeURIComponent(magnetUri)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Real-Debrid add magnet error:', error);
      throw error;
    }
  }

  // Select files from torrent
  async selectFiles(torrentId, fileIds = 'all') {
    if (!this.api) throw new Error('API key not set');
    try {
      await this.api.post(`/torrents/selectFiles/${torrentId}`,
        `files=${fileIds}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      return true;
    } catch (error) {
      console.error('Real-Debrid select files error:', error);
      throw error;
    }
  }

  // Get torrent info
  async getTorrentInfo(torrentId) {
    if (!this.api) throw new Error('API key not set');
    try {
      const response = await this.api.get(`/torrents/info/${torrentId}`);
      return response.data;
    } catch (error) {
      console.error('Real-Debrid torrent info error:', error);
      throw error;
    }
  }

  // Unrestrict link to get direct download URL
  async unrestrictLink(link) {
    if (!this.api) throw new Error('API key not set');
    try {
      const response = await this.api.post('/unrestrict/link',
        `link=${encodeURIComponent(link)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Real-Debrid unrestrict link error:', error);
      throw error;
    }
  }

  // Complete flow: Add magnet, select files, get download link
  async processStream(magnetUri, infoHash) {
    if (!this.api) throw new Error('API key not set');

    try {
      // 1. Check if cached
      const cacheStatus = await this.checkCache(infoHash);
      const isCached = Object.keys(cacheStatus).length > 0;

      // 2. Add magnet
      const addResult = await this.addMagnet(magnetUri);
      const torrentId = addResult.id;

      // 3. Select files (select all by default)
      await this.selectFiles(torrentId);

      // 4. Wait a bit and get torrent info
      await new Promise(resolve => setTimeout(resolve, isCached ? 500 : 2000));

      let torrentInfo = await this.getTorrentInfo(torrentId);

      // 5. If not cached, wait for download
      if (!isCached) {
        let attempts = 0;
        while (torrentInfo.status !== 'downloaded' && attempts < 60) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          torrentInfo = await this.getTorrentInfo(torrentId);
          attempts++;
        }
      }

      // 6. Get the direct link
      if (torrentInfo.links && torrentInfo.links.length > 0) {
        // Find the largest file (usually the movie)
        const largestLink = torrentInfo.links[0]; // They're usually sorted by size
        const unrestrictedLink = await this.unrestrictLink(largestLink);

        return {
          success: true,
          link: unrestrictedLink.download,
          filename: unrestrictedLink.filename,
          filesize: unrestrictedLink.filesize,
          cached: isCached,
          torrentInfo: torrentInfo,
        };
      } else {
        throw new Error('No downloadable links found');
      }
    } catch (error) {
      console.error('Real-Debrid process stream error:', error);
      throw error;
    }
  }
}

export default new RealDebridService();
