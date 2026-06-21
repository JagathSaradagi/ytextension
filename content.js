// OneShot Content Script - Core Logic
// Dual-player prebuffer, SponsorBlock, Ad-skip with static-frame overlay

(function() {
  'use strict';

  // Global state
  let queue = [];
  let currentIndex = 0;
  let globalTime = 0;
  let totalDuration = 0;
  let player1 = null;
  let player2 = null;
  let activePlayer = 1;
  let isPlaying = false;
  let sponsorSegments = [];
  let adObserver = null;
  let progressInterval = null;
  let lastFrameCanvas = null;
  let lastFrameCtx = null;
  const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  // DOM Elements (will be set when overlay is injected)
  let overlay = null;
  let player1Container = null;
  let player2Container = null;
  let adOverlay = null;
  let adFrame = null;
  let progressFill = null;
  let progressSlider = null;
  let currentTimeEl = null;
  let totalTimeEl = null;
  let currentVideoTitle = null;
  let videoProgress = null;
  let playPauseBtn = null;
  let sponsorStatus = null;
  let sponsorMessage = null;

  // YouTube API States
  const YT_STATE = {
    UNSTARTED: -1,
    ENDED: 0,
    PLAYING: 1,
    PAUSED: 2,
    BUFFERING: 3,
    CUED: 5
  };

  // Initialize YouTube IFrame API
  let ytReady = false;
  window.onYouTubeIframeAPIReady = function() {
    ytReady = true;
    console.log('YouTube IFrame API Ready');
  };

  // Load YouTube IFrame API if not already loaded
  if (!window.YT) {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
  } else {
    ytReady = true;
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

  // Parse ISO8601 duration to seconds
  function parseDuration(isoDuration) {
    const match = isoDuration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return 0;
    
    const hours = (match[1] || '').replace('H', '') || 0;
    const minutes = (match[2] || '').replace('M', '') || 0;
    const seconds = (match[3] || '').replace('S', '') || 0;
    
    return parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds);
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

  // Fetch video metadata with caching and fallback
  async function fetchVideoMetadata(videoIds) {
    // Try cache first
    const { cached, uncached } = await getFromCache(videoIds);
    
    if (uncached.length === 0) {
      return cached;
    }

    let apiMetadata = null;
    
    // Try YouTube Data API if key is provided
    const YOUTUBE_API_KEY = 'YOUR_API_KEY_HERE'; // Will be replaced by user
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

  // Fetch SponsorBlock segments
  async function fetchSponsorSegments(videoId) {
    try {
      const response = await fetch(
        `https://sponsor.ajay.app/api/skipSegments?videoID=${videoId}&categories=["sponsor","intro","outro","selfpromo","interaction","music_offtopic"]`
      );
      const data = await response.json();
      return data.map(seg => ({
        start: seg.segment[0],
        end: seg.segment[1],
        category: seg.category
      }));
    } catch (error) {
      console.error('SponsorBlock API Error:', error);
      return [];
    }
  }

  // Check if current time is in a sponsor segment
  function isInSponsorSegment(time) {
    return sponsorSegments.find(seg => time >= seg.start && time <= seg.end);
  }

  // Skip sponsor segment
  function skipSponsorSegment() {
    if (!player1) return;
    
    const currentTime = player1.getCurrentTime();
    const segment = isInSponsorSegment(currentTime);
    
    if (segment) {
      sponsorStatus.style.display = 'block';
      sponsorMessage.textContent = `Skipping ${segment.category}...`;
      player1.seekTo(segment.end);
      
      setTimeout(() => {
        sponsorStatus.style.display = 'none';
      }, 1000);
    }
  }

  // Initialize players
  function initPlayers() {
    if (!ytReady) {
      setTimeout(initPlayers, 100);
      return;
    }

    const playerConfig = {
      height: '100%',
      width: '100%',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
        iv_load_policy: 3,
        playsinline: 1
      },
      events: {
        onStateChange: onPlayerStateChange,
        onError: onPlayerError
      }
    };

    player1 = new YT.Player('player1', playerConfig);
    player2 = new YT.Player('player2', playerConfig);

    // Wait for players to be ready
    const checkReady = setInterval(() => {
      if (player1 && player2 && player1.getPlayerState !== undefined && player2.getPlayerState !== undefined) {
        clearInterval(checkReady);
        setupAdObserver();
        setupCanvas();
      }
    }, 100);
  }

  // Setup canvas for static frame capture
  function setupCanvas() {
    lastFrameCanvas = document.createElement('canvas');
    lastFrameCtx = lastFrameCanvas.getContext('2d');
  }

  // Capture last frame before ad
  function captureLastFrame() {
    try {
      const videoElement = document.querySelector('#player1 video');
      if (videoElement) {
        lastFrameCanvas.width = videoElement.videoWidth;
        lastFrameCanvas.height = videoElement.videoHeight;
        lastFrameCtx.drawImage(videoElement, 0, 0);
        adFrame.src = lastFrameCanvas.toDataURL();
      }
    } catch (error) {
      console.error('Error capturing frame:', error);
    }
  }

  // Setup ad observer
  function setupAdObserver() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const target = mutation.target;
          if (target.classList.contains('ad-showing')) {
            handleAdStart();
          } else if (target.classList.contains('ad-showing') === false && adOverlay.style.display === 'block') {
            handleAdEnd();
          }
        }
      });
    });

    // Observe for ad elements
    const checkForAds = setInterval(() => {
      const adElement = document.querySelector('.html5-video-player');
      if (adElement) {
        observer.observe(adElement, { attributes: true, attributeFilter: ['class'] });
        clearInterval(checkForAds);
      }
    }, 500);
  }

  // Handle ad start
  function handleAdStart() {
    captureLastFrame();
    adOverlay.style.display = 'flex';
    
    if (player1) {
      player1.mute();
    }

    // Try to click skip button
    const skipAd = setInterval(() => {
      const skipButton = document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button');
      if (skipButton) {
        skipButton.click();
        clearInterval(skipAd);
      }
    }, 100);

    // For unskippable ads, speed up
    setTimeout(() => {
      if (adOverlay.style.display === 'flex' && player1) {
        player1.setPlaybackRate(16);
      }
    }, 3000);

    // Cleanup skip interval after 10 seconds
    setTimeout(() => clearInterval(skipAd), 10000);
  }

  // Handle ad end
  function handleAdEnd() {
    adOverlay.style.display = 'none';
    if (player1) {
      player1.unMute();
      player1.setPlaybackRate(1);
    }
  }

  // Player state change handler
  function onPlayerStateChange(event) {
    const player = event.target;
    const state = event.data;

    if (state === YT_STATE.ENDED) {
      if (player === player1) {
        swapPlayers();
        currentIndex++;
        if (currentIndex < queue.length) {
          playIndex(currentIndex);
        } else {
          showReplayUI();
        }
      }
    } else if (state === YT_STATE.PLAYING) {
      isPlaying = true;
      updatePlayPauseButton();
    } else if (state === YT_STATE.PAUSED) {
      isPlaying = false;
      updatePlayPauseButton();
    }
  }

  // Player error handler
  function onPlayerError(event) {
    const errorCode = event.data;
    console.error('Player error:', errorCode);
    
    if (errorCode === 2 || errorCode === 5 || errorCode === 100 || errorCode === 101 || errorCode === 150) {
      // Embed disabled or video not found
      showToast(`Video ${currentIndex + 1} is not available. Skipping...`);
      currentIndex++;
      if (currentIndex < queue.length) {
        playIndex(currentIndex);
      } else {
        showReplayUI();
      }
    }
  }

  // Swap players
  function swapPlayers() {
    if (activePlayer === 1) {
      player1Container.classList.remove('active');
      player2Container.classList.add('active');
      activePlayer = 2;
    } else {
      player2Container.classList.remove('active');
      player1Container.classList.add('active');
      activePlayer = 1;
    }
  }

  // Play video at index
  function playIndex(index) {
    if (index >= queue.length) return;

    currentIndex = index;
    const video = queue[index];

    // Update UI
    currentVideoTitle.textContent = video.title;
    updateQueueUI();

    // Load video
    if (activePlayer === 1) {
      player1.loadVideoById(video.id);
      if (index + 1 < queue.length) {
        player2.cueVideoById(queue[index + 1].id);
      }
    } else {
      player2.loadVideoById(video.id);
      if (index + 1 < queue.length) {
        player1.cueVideoById(queue[index + 1].id);
      }
    }

    // Fetch sponsor segments
    fetchSponsorSegments(video.id).then(segments => {
      sponsorSegments = segments;
    });

    // Start progress tracking
    startProgressTracking();
  }

  // Start progress tracking
  function startProgressTracking() {
    if (progressInterval) clearInterval(progressInterval);

    progressInterval = setInterval(() => {
      if (!isPlaying) return;

      const currentPlayer = activePlayer === 1 ? player1 : player2;
      if (!currentPlayer || !currentPlayer.getCurrentTime) return;

      const currentTime = currentPlayer.getCurrentTime();
      const video = queue[currentIndex];
      
      if (!video) return;

      globalTime = video.startOffset + currentTime;
      const progress = (globalTime / totalDuration) * 100;

      // Update progress bar
      progressFill.style.width = `${progress}%`;
      progressSlider.value = progress;
      currentTimeEl.textContent = formatTime(globalTime);
      videoProgress.textContent = `${formatTime(globalTime)} / ${formatTime(totalDuration)}`;

      // Check for sponsor segments
      skipSponsorSegment();

    }, 250);
  }

  // Update play/pause button
  function updatePlayPauseButton() {
    playPauseBtn.textContent = isPlaying ? '⏸' : '▶';
  }

  // Update queue UI
  function updateQueueUI() {
    const queueList = document.getElementById('queuePanelList');
    if (!queueList) return;

    queueList.innerHTML = queue.map((video, index) => `
      <div class="queue-panel-item ${index === currentIndex ? 'active' : ''}" data-index="${index}">
        <div class="queue-panel-item-number">${index + 1}</div>
        <div class="queue-panel-item-info">
          <div class="queue-panel-item-title">${video.title}</div>
          <div class="queue-panel-item-duration">${formatTime(video.duration)}</div>
        </div>
      </div>
    `).join('');

    // Add click listeners
    queueList.querySelectorAll('.queue-panel-item').forEach(item => {
      item.addEventListener('click', () => {
        const index = parseInt(item.dataset.index);
        playIndex(index);
      });
    });
  }

  // Show replay UI
  function showReplayUI() {
    isPlaying = false;
    updatePlayPauseButton();
    showToast('Queue completed! Click play to replay.');
  }

  // Show toast message
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 2147483648;
      animation: fadeIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Calculate total duration and start offsets
  function calculateQueueMetadata() {
    let offset = 0;
    totalDuration = 0;

    queue.forEach(video => {
      video.startOffset = offset;
      offset += video.duration;
      totalDuration += video.duration;
    });

    totalTimeEl.textContent = formatTime(totalDuration);
  }

  // Inject overlay
  function injectOverlay() {
    // Check if overlay already exists
    if (document.getElementById('oneshot-overlay')) {
      overlay = document.getElementById('oneshot-overlay');
      setupOverlayElements();
      return;
    }

    // Fetch overlay.html
    fetch(chrome.runtime.getURL('overlay.html'))
      .then(response => response.text())
      .then(html => {
        const div = document.createElement('div');
        div.innerHTML = html;
        document.body.appendChild(div.firstElementChild);
        
        overlay = document.getElementById('oneshot-overlay');
        setupOverlayElements();
        initPlayers();
      });
  }

  // Setup overlay elements
  function setupOverlayElements() {
    player1Container = document.getElementById('player1-container');
    player2Container = document.getElementById('player2-container');
    adOverlay = document.getElementById('adOverlay');
    adFrame = document.getElementById('adFrame');
    progressFill = document.getElementById('progressFill');
    progressSlider = document.getElementById('progressSlider');
    currentTimeEl = document.getElementById('currentTime');
    totalTimeEl = document.getElementById('totalTime');
    currentVideoTitle = document.getElementById('currentVideoTitle');
    videoProgress = document.getElementById('videoProgress');
    playPauseBtn = document.getElementById('playPauseBtn');
    sponsorStatus = document.getElementById('sponsorStatus');
    sponsorMessage = document.getElementById('sponsorMessage');

    // Setup event listeners
    setupEventListeners();
  }

  // Setup event listeners
  function setupEventListeners() {
    // Close button
    document.getElementById('closeBtn').addEventListener('click', () => {
      if (overlay) {
        overlay.remove();
        if (progressInterval) clearInterval(progressInterval);
      }
    });

    // Play/Pause
    playPauseBtn.addEventListener('click', togglePlayPause);

    // Progress slider
    progressSlider.addEventListener('input', (e) => {
      const seekTime = (e.target.value / 100) * totalDuration;
      seekToGlobalTime(seekTime);
    });

    // Previous/Next
    document.getElementById('prevBtn').addEventListener('click', () => {
      if (currentIndex > 0) playIndex(currentIndex - 1);
    });

    document.getElementById('nextBtn').addEventListener('click', () => {
      if (currentIndex < queue.length - 1) playIndex(currentIndex + 1);
    });

    // Rewind/Forward
    document.getElementById('rewindBtn').addEventListener('click', () => {
      const currentPlayer = activePlayer === 1 ? player1 : player2;
      if (currentPlayer) {
        currentPlayer.seekTo(currentPlayer.getCurrentTime() - 10);
      }
    });

    document.getElementById('forwardBtn').addEventListener('click', () => {
      const currentPlayer = activePlayer === 1 ? player1 : player2;
      if (currentPlayer) {
        currentPlayer.seekTo(currentPlayer.getCurrentTime() + 10);
      }
    });

    // Speed
    document.getElementById('speedBtn').addEventListener('click', () => {
      const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
      const currentPlayer = activePlayer === 1 ? player1 : player2;
      if (currentPlayer) {
        const currentRate = currentPlayer.getPlaybackRate();
        const currentIndex = speeds.indexOf(currentRate);
        const nextIndex = (currentIndex + 1) % speeds.length;
        currentPlayer.setPlaybackRate(speeds[nextIndex]);
        document.getElementById('speedBtn').textContent = `${speeds[nextIndex]}x`;
      }
    });

    // Volume/Mute
    document.getElementById('volumeBtn').addEventListener('click', () => {
      const currentPlayer = activePlayer === 1 ? player1 : player2;
      if (currentPlayer) {
        if (currentPlayer.isMuted()) {
          currentPlayer.unMute();
          document.getElementById('volumeBtn').textContent = '🔊';
        } else {
          currentPlayer.mute();
          document.getElementById('volumeBtn').textContent = '🔇';
        }
      }
    });

    // Fullscreen
    document.getElementById('fullscreenBtn').addEventListener('click', () => {
      if (overlay.requestFullscreen) {
        overlay.requestFullscreen();
      } else if (overlay.webkitRequestFullscreen) {
        overlay.webkitRequestFullscreen();
      }
    });

    // Toggle queue panel
    document.getElementById('toggleQueue').addEventListener('click', () => {
      document.querySelector('.queue-panel').classList.toggle('open');
    });

    // Share button
    document.getElementById('shareBtn').addEventListener('click', generateShareUrl);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboard);
  }

  // Toggle play/pause
  function togglePlayPause() {
    const currentPlayer = activePlayer === 1 ? player1 : player2;
    if (!currentPlayer) return;

    if (isPlaying) {
      currentPlayer.pauseVideo();
    } else {
      currentPlayer.playVideo();
    }
  }

  // Seek to global time
  function seekToGlobalTime(time) {
    // Find which video this time falls in
    for (let i = 0; i < queue.length; i++) {
      const video = queue[i];
      if (time >= video.startOffset && time < video.startOffset + video.duration) {
        const videoTime = time - video.startOffset;
        if (i !== currentIndex) {
          playIndex(i);
        }
        const currentPlayer = activePlayer === 1 ? player1 : player2;
        if (currentPlayer) {
          currentPlayer.seekTo(videoTime);
        }
        break;
      }
    }
  }

  // Handle keyboard shortcuts
  function handleKeyboard(e) {
    if (!overlay || overlay.style.display === 'none') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlayPause();
        break;
      case 'KeyJ':
        document.getElementById('rewindBtn').click();
        break;
      case 'KeyL':
        document.getElementById('forwardBtn').click();
        break;
      case 'KeyK':
        document.getElementById('speedBtn').click();
        break;
      case 'KeyP':
        document.getElementById('prevBtn').click();
        break;
      case 'KeyN':
        document.getElementById('nextBtn').click();
        break;
      case 'KeyM':
        document.getElementById('volumeBtn').click();
        break;
      case 'KeyF':
        document.getElementById('fullscreenBtn').click();
        break;
      case 'Escape':
        document.getElementById('closeBtn').click();
        break;
    }
  }

  // Generate shareable URL
  function generateShareUrl() {
    const videoIds = queue.map(v => v.id);
    const compressed = btoa(JSON.stringify(videoIds));
    const shareUrl = `https://oneshot.app/q/${compressed}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      showToast('Share URL copied to clipboard!');
    });
  }

  // Start playback with queue
  function startPlayback(videoQueue) {
    queue = videoQueue;
    calculateQueueMetadata();
    injectOverlay();
    
    // Wait for overlay to be ready, then start playing
    const checkOverlay = setInterval(() => {
      if (overlay && player1 && player2) {
        clearInterval(checkOverlay);
        playIndex(0);
      }
    }, 100);
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'startPlayback') {
      startPlayback(request.queue);
      sendResponse({ success: true });
    } else if (request.action === 'getVideoLinks') {
      const links = [];
      document.querySelectorAll('a[href*="youtube.com/watch"], a[href*="youtu.be/"]').forEach(link => {
        const href = link.href;
        if (href.includes('v=') || href.includes('youtu.be/')) {
          links.push(href);
        }
      });
      sendResponse({ links });
    }
    return true;
  });

  // Check for shared URL on page load
  const urlParams = new URLSearchParams(window.location.search);
  const sharedQueue = urlParams.get('q');
  if (sharedQueue) {
    try {
      const videoIds = JSON.parse(atob(sharedQueue));
      // Fetch metadata with caching and fallback
      fetchVideoMetadata(videoIds).then(queue => {
        if (queue && queue.length > 0) {
          startPlayback(queue);
        }
      });
    } catch (error) {
      console.error('Error loading shared queue:', error);
    }
  }

})();
