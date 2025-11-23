# 🎬 Mohvies Desktop

A super fast and clean desktop movie streaming application built with Electron, React, and Vite.

## ✨ Features

- **🔍 Movie Discovery**: Search and browse movies using TMDB API
- **⚡ Lightning Fast**: Instant streaming with Real-Debrid cached torrents
- **🎯 Smart Torrent Finding**: Automatically finds the best quality torrents via Torrentio
- **📺 Multiple Qualities**: Choose from 4K, 1080p, 720p, and more
- **🎨 Clean UI**: Modern, minimalist interface with dark theme
- **🖥️ Desktop Native**: Built with Electron for a native app experience
- **🎮 External Player Support**: Open streams in VLC, MPV, or download directly

## 🚀 How It Works

1. **Movie Discovery (TMDB)**
   - Search for any movie
   - Browse trending and popular movies
   - Get detailed information including cast, ratings, and more

2. **Finding Torrents (Torrentio)**
   - Automatically queries Torrentio for available torrents
   - Shows multiple quality options with seeders count
   - Sorted by quality and availability

3. **Real-Debrid Processing**
   - Checks if torrent is cached (instant streaming)
   - If not cached, downloads to Real-Debrid servers
   - Provides direct HTTPS streaming links
   - Your IP stays private (not in torrent swarm)

4. **Streaming/Downloading**
   - Stream directly in VLC or MPV
   - Download at full speed
   - High-quality direct links

## 🎉 Ready to Use!

This app comes **pre-configured** with API keys and is ready to use immediately! Just install and run.

### Optional: VLC Player (Recommended)
- Install [VLC](https://www.videolan.org/vlc/) for the best playback experience
- Without VLC, you can still download movies or stream in your browser

### If You Want to Use Your Own API Keys

You can optionally configure your own:

1. **TMDB API Key** (Free)
   - Sign up at [TMDB](https://www.themoviedb.org/)
   - Get your API key from [TMDB API Settings](https://www.themoviedb.org/settings/api)

2. **Real-Debrid Account** (Paid - ~$3/month)
   - Sign up at [Real-Debrid](https://real-debrid.com/)
   - Get your API token from [Real-Debrid API](https://real-debrid.com/apitoken)

3. Enter them in Settings (⚙️ icon) within the app

## 🛠️ Installation

### Development Mode

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd MohviesDesktop.
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the app in development mode**
   ```bash
   npm run electron:dev
   ```

### Production Build

Build the app for your platform:

```bash
# Build for current platform
npm run build
npm run electron:build

# The installer will be in the 'release' folder
```

## ⚙️ Configuration

**The app is pre-configured and ready to use!** No setup required.

### Optional: Use Your Own API Keys

If you want to use your own API keys:

1. Click the **Settings** icon (⚙️ in top right)
2. Enter your **TMDB API Key** (optional)
3. Enter your **Real-Debrid API Token** (optional)
4. Click **Save Settings**

Your API keys are stored locally and never shared.

## 🎯 Usage

1. **Search for Movies**
   - Use the search bar to find any movie
   - Or browse Trending/Popular sections

2. **Select a Movie**
   - Click on any movie card to view details
   - See ratings, cast, plot, and more

3. **Choose Quality**
   - View available torrents with different qualities
   - Click "Select" on your preferred quality

4. **Stream or Download**
   - If cached: Instant streaming link
   - If not cached: Wait 2-5 minutes for Real-Debrid to download
   - Click "Play in VLC" or "Download"

## 🏗️ Tech Stack

- **Electron**: Desktop application framework
- **React**: UI library
- **Vite**: Fast build tool and dev server
- **Axios**: HTTP client for API calls
- **Lucide React**: Beautiful icon library

## 📁 Project Structure

```
MohviesDesktop/
├── electron/           # Electron main process
│   └── main.js        # Main Electron entry point
├── src/
│   ├── components/    # React components
│   │   ├── TitleBar.jsx
│   │   ├── Settings.jsx
│   │   ├── MovieCard.jsx
│   │   └── MovieDetails.jsx
│   ├── services/      # API services
│   │   ├── tmdb.js
│   │   ├── torrentio.js
│   │   └── realDebrid.js
│   ├── App.jsx        # Main App component
│   └── main.jsx       # React entry point
├── index.html
├── package.json
└── vite.config.js
```

## 🔒 Privacy & Security

- API keys stored locally only
- No data sent to external servers except API services
- Your IP is protected by Real-Debrid
- No torrent client required (no P2P exposure)

## ⚠️ Legal Disclaimer

This application is for personal use only. Users are responsible for complying with their local laws regarding content access and copyright. The developers do not host, store, or distribute any copyrighted content.

## 🐛 Troubleshooting

### "No streams found"
- Check if the movie has an IMDB ID
- Try a different movie
- Torrentio might be temporarily down

### "Failed to process stream"
- Verify your Real-Debrid API key is correct
- Check your Real-Debrid account is active
- Ensure you have premium Real-Debrid account

### VLC doesn't open
- Make sure VLC is installed
- On Linux, you might need to install `vlc` package
- Try clicking "Download" instead and open manually

## 🤝 Contributing

This is a personal project, but feel free to fork and modify for your own use!

## 📝 License

MIT License - Use at your own risk

## 🙏 Credits

- [TMDB](https://www.themoviedb.org/) - Movie database API
- [Torrentio](https://torrentio.strem.fun/) - Torrent indexer
- [Real-Debrid](https://real-debrid.com/) - Premium link generator

---

**Enjoy your movies! 🍿**
