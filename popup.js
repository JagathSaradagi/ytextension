// OneShot Popup Script
let queue = [];
const YOUTUBE_API_KEY = 'YOUR_API_KEY_HERE'; // Optional: Add your API key for better metadata
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// DOM Elements
const urlInput = document.getElementById('urlInput');
const addFromPageBtn = document.getElementById('addFromPage');
const clearBtn = document.getElementById('clearBtn');
const queueList = document.getElementById('queueList');
const queueCount = document.getElementById('queueCount');
const totalDuration = document.getElementById('totalDuration');
const playBtn = document.getElementById('playBtn');
const shareSection = document.getElementById('shareSection');
const shareUrl = document.getElementById('shareUrl');
const copyBtn = document.getElementById('copyBtn');

// Extract video ID from YouTube URL
function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// Parse ISO8601 duration to seconds
function parseDuration(isoDuration) {
  const match = isoDuration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return 0;
  
  const hours = (match[1] || '').replace('H', '') || 0;
  const minutes = (match[2] || '').replace('M', '') || 0;
  const seconds = (match[3] || '').replace('S', '') || 0;
  
  return parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds);
}

// Format seconds to time string
function formatTime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Get metadata from cache
async function getFromCache(videoIds) {
  const result = await chrome.storage.local.get(['metadataCache']);
  const cache = result.metadataCache || {};
  const cached = [];
  const uncached = [];

  for (const videoId of videoIds) {
    if (cache[videoId] && Date.now() - cache[videoId].timestamp < CACHE_EXPIRY) {
      cached.push(cache[videoId].data);
    } else {
      uncached.push(videoId);
    }
  }

  return { cached, uncached };
}

// Save metadata to cache
async function saveToCache(metadata) {
  const result = await chrome.storage.local.get(['metadataCache']);
  const cache = result.metadataCache || {};

  for (const video of metadata) {
    cache[video.id] = {
      data: video,
      timestamp: Date.now()
    };
  }

  await chrome.storage.local.set({ metadataCache: cache });
}

// Fetch video metadata from YouTube oEmbed (fallback, no API key required)
async function fetchMetadataFromOEmbed(videoId) {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    );
    const data = await response.json();
    
    return {
      id: videoId,
      title: data.title,
      duration: 0 // oEmbed doesn't provide duration
    };
  } catch (error) {
    console.error('oEmbed fallback failed:', error);
    return null;
  }
}

// Fetch video metadata from YouTube Data API
async function fetchVideoMetadata(videoIds) {
  // Try cache first
  const { cached, uncached } = await getFromCache(videoIds);
  
  if (uncached.length === 0) {
    return cached;
  }

  let apiMetadata = null;
  
  // Try YouTube Data API if key is provided
  if (YOUTUBE_API_KEY && YOUTUBE_API_KEY !== 'YOUR_API_KEY_HERE') {
    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,snippet&id=${uncached.join(',')}&key=${YOUTUBE_API_KEY}`
      );
      const data = await response.json();
      
      if (!data.error && data.items) {
        apiMetadata = data.items.map(item => ({
          id: item.id,
          title: item.snippet.title,
          duration: parseDuration(item.contentDetails.duration)
        }));
        await saveToCache(apiMetadata);
      }
    } catch (error) {
      console.error('YouTube API Error:', error);
    }
  }

  // Fallback to oEmbed for uncached videos if API failed
  if (!apiMetadata) {
    const fallbackMetadata = [];
    for (const videoId of uncached) {
      const metadata = await fetchMetadataFromOEmbed(videoId);
      if (metadata) {
        fallbackMetadata.push(metadata);
      } else {
        // Last resort: add with placeholder
        fallbackMetadata.push({
          id: videoId,
          title: `Video ${cached.length + fallbackMetadata.length + 1}`,
          duration: 0
        });
      }
    }
    apiMetadata = fallbackMetadata;
    await saveToCache(apiMetadata);
  }

  return [...cached, ...apiMetadata];
}

// Add URLs to queue
async function addUrlsToQueue(urls) {
  const videoIds = [];
  const urlMap = new Map();
  
  for (const url of urls) {
    const videoId = extractVideoId(url.trim());
    if (videoId && !queue.find(v => v.id === videoId)) {
      videoIds.push(videoId);
      urlMap.set(videoId, url.trim());
    }
  }
  
  if (videoIds.length === 0) return;
  
  // Fetch metadata with caching and fallback
  const metadata = await fetchVideoMetadata(videoIds);
  if (metadata) {
    queue.push(...metadata);
  }
  
  updateQueueUI();
}

// Update queue UI
function updateQueueUI() {
  queueCount.textContent = queue.length;
  
  let totalSec = 0;
  queue.forEach(video => {
    totalSec += video.duration;
  });
  totalDuration.textContent = formatTime(totalSec);
  
  if (queue.length === 0) {
    queueList.innerHTML = '<div class="empty-state">No videos in queue</div>';
    playBtn.disabled = true;
    shareSection.style.display = 'none';
    return;
  }
  
  queueList.innerHTML = queue.map((video, index) => `
    <div class="queue-item">
      <div class="queue-item-number">${index + 1}</div>
      <div class="queue-item-info">
        <div class="queue-item-title">${video.title}</div>
        <div class="queue-item-duration">${formatTime(video.duration)}</div>
      </div>
      <button class="queue-item-remove" data-index="${index}">×</button>
    </div>
  `).join('');
  
  playBtn.disabled = false;
  
  // Add remove button listeners
  document.querySelectorAll('.queue-item-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      queue.splice(index, 1);
      updateQueueUI();
    });
  });
}

// Generate shareable URL
function generateShareUrl() {
  const videoIds = queue.map(v => v.id);
  const compressed = btoa(JSON.stringify(videoIds));
  return `https://oneshot.app/q/${compressed}`;
}

// Load queue from share URL
function loadFromShareUrl(encoded) {
  try {
    const videoIds = JSON.parse(atob(encoded));
    fetchVideoMetadata(videoIds).then(metadata => {
      if (metadata) {
        queue = metadata;
        updateQueueUI();
      }
    });
  } catch (error) {
    console.error('Error loading share URL:', error);
  }
}

// Event Listeners
urlInput.addEventListener('input', () => {
  const urls = urlInput.value.split('\n').filter(url => url.trim());
  if (urls.length > 0) {
    addUrlsToQueue(urls);
    urlInput.value = '';
  }
});

addFromPageBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { action: 'getVideoLinks' }, (response) => {
    if (response && response.links) {
      addUrlsToQueue(response.links);
    }
  });
});

clearBtn.addEventListener('click', () => {
  queue = [];
  updateQueueUI();
});

playBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Inject overlay
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content.js']
  }, () => {
    chrome.tabs.sendMessage(tab.id, {
      action: 'startPlayback',
      queue: queue
    });
  });
  
  window.close();
});

copyBtn.addEventListener('click', () => {
  shareUrl.select();
  document.execCommand('copy');
  copyBtn.textContent = 'Copied!';
  setTimeout(() => {
    copyBtn.textContent = 'Copy';
  }, 2000);
});

// Check for share URL on load
const urlParams = new URLSearchParams(window.location.search);
const shareData = urlParams.get('q');
if (shareData) {
  loadFromShareUrl(shareData);
}

// Load saved queue from storage
chrome.storage.local.get(['queue'], (result) => {
  if (result.queue) {
    queue = result.queue;
    updateQueueUI();
  }
});

// Save queue to storage on change
const originalUpdateQueueUI = updateQueueUI;
updateQueueUI = function() {
  originalUpdateQueueUI();
  chrome.storage.local.set({ queue });
};
