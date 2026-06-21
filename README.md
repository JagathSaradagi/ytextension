# OneShot - Seamless Queue Player for YouTube

Turn any set of YouTube videos into a single, gapless, ad-minimal playback experience with one progress bar.

## Features

- **Dual-Player Prebuffer Swap**: True 0ms gap between videos using two IFrame players
- **SponsorBlock Integration**: Auto-skips sponsors, intros, outros, and self-promotion
- **Ad Skipping**: Auto-skips ads with static-frame overlay for unskippable ads
- **Unified Progress Bar**: Single timeline showing progress across entire queue
- **Shareable URLs**: Generate shareable links for your queue
- **Keyboard Shortcuts**: Full keyboard control (Space, J, L, K, P, N, M, F)
- **Queue Management**: Add videos from current page or paste URLs

## Installation

### Option 1: Without API Key (Recommended for testing)
The extension works without an API key using YouTube's free oEmbed API and caching. Duration won't be shown, but all other features work perfectly.

1. **Load Extension in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `ytextension` folder

### Option 2: With API Key (For duration display)
If you want video duration displayed, add a YouTube Data API key:

1. **Get YouTube Data API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable YouTube Data API v3
   - Create credentials (API Key)
   - Restrict key to YouTube Data API v3 and your extension ID

2. **Add API Key to Extension**:
   - Open `popup.js` and `content.js`
   - Replace `YOUR_API_KEY_HERE` with your actual API key

3. **Load Extension in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `ytextension` folder

**Note:** The extension uses smart caching to minimize API calls. With 200 users, you may need to request a quota increase from Google or rely on the oEmbed fallback.

## Usage

### Basic Usage

1. Click the OneShot extension icon
2. Paste YouTube URLs (one per line) or click "Select from Current Page"
3. Click "Play as OneShot"
4. Enjoy seamless playback!

### Keyboard Shortcuts

- **Space**: Play/Pause
- **J**: Rewind 10 seconds
- **L**: Forward 10 seconds
- **K**: Cycle playback speed (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
- **P**: Previous video
- **N**: Next video
- **M**: Mute/Unmute
- **F**: Fullscreen
- **Escape**: Close overlay

### Sharing Queues

1. Build your queue in the popup
2. Click the "🔗 Share Queue" button in the overlay
3. Share the URL with friends - they'll get the same seamless experience

### Context Menu

Right-click on any YouTube link and select "Add to OneShot Queue" to quickly add videos.

## How It Works

### Dual-Player Prebuffer

The extension uses two YouTube IFrame players:
- Player 1: Currently visible and playing
- Player 2: Hidden, preloading the next video

When Player 1 ends, the visibility swaps instantly (0ms gap), and Player 2 becomes visible while Player 1 preloads the next video.

### Ad Skipping

- Detects when YouTube shows ads via MutationObserver
- Captures the last frame before the ad
- Shows static frame overlay during ad
- Auto-clicks skip buttons
- Speeds up unskippable ads to 16x

### SponsorBlock Integration

- Fetches skip segments from SponsorBlock API
- Auto-skips segments during playback
- Shows notification when skipping

## File Structure

```
ytextension/
├── manifest.json          # Extension manifest
├── popup.html            # Extension popup UI
├── popup.css             # Popup styling
├── popup.js              # Popup logic
├── overlay.html          # Full-screen player overlay
├── styles.css            # Overlay styling
├── content.js            # Core playback logic
├── background.js         # Service worker
├── icons/                # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
└── README.md             # This file
```

## API Requirements

The extension requires:
- **YouTube Data API v3**: For video metadata (duration, title)
- **SponsorBlock API**: For segment skipping (free, no key required)

## Privacy

- No data is sent to external servers except:
  - YouTube Data API (for metadata)
  - SponsorBlock API (for skip segments)
- No user data is collected or stored
- All queue data is stored locally in Chrome storage

## Limitations

- Age-restricted videos may not play in IFrame (user will be prompted to open in YouTube)
- Videos with embed disabled will be skipped with notification
- Live streams and premieres are not supported

## Troubleshooting

**Videos not loading?**
- Check that your YouTube API key is valid and has the correct restrictions
- Ensure you're on a YouTube page when clicking the extension

**Ads not skipping?**
- Some ad formats may not be detectable
- The static-frame overlay helps mask unskippable ads

**SponsorBlock not working?**
- Check your internet connection
- SponsorBlock API may be temporarily unavailable

## Development

To modify the extension:
1. Make changes to the source files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the OneShot extension card
4. Reload the YouTube page to test changes

## License

This extension is for educational purposes. Please respect YouTube's Terms of Service.

## Credits

- [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference)
- [SponsorBlock](https://sponsor.ajay.app/)
- Inspired by MultiTube, Smart YouTube TV, and Netflix
