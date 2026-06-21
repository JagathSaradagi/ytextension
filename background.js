// OneShot Background Service Worker
// Handles extension lifecycle and message passing

chrome.runtime.onInstalled.addListener(() => {
  console.log('OneShot extension installed');
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getVideoLinks') {
    // Forward to content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, request, (response) => {
          sendResponse(response);
        });
      }
    });
    return true; // Keep message channel open for async response
  }

  if (request.action === 'startPlayback') {
    // Forward to content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, request, (response) => {
          sendResponse(response);
        });
      }
    });
    return true;
  }

  if (request.action === 'saveQueue') {
    // Save queue to storage
    chrome.storage.local.set({ queue: request.queue }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.action === 'loadQueue') {
    // Load queue from storage
    chrome.storage.local.get(['queue'], (result) => {
      sendResponse({ queue: result.queue || [] });
    });
    return true;
  }
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { action: command });
    }
  });
});

// Context menu for adding videos to queue
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'addVideoToQueue',
    title: 'Add to OneShot Queue',
    contexts: ['link'],
    targetUrlPatterns: ['*://www.youtube.com/watch*', '*://youtu.be/*']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'addVideoToQueue') {
    chrome.storage.local.get(['queue'], (result) => {
      const queue = result.queue || [];
      const url = info.linkUrl;
      
      // Extract video ID
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
        /youtube\.com\/watch\?.*v=([^&\n?#]+)/
      ];
      
      let videoId = null;
      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
          videoId = match[1];
          break;
        }
      }
      
      if (videoId && !queue.find(v => v.id === videoId)) {
        // Add to queue with placeholder data
        queue.push({
          id: videoId,
          title: `Video ${queue.length + 1}`,
          duration: 0
        });
        
        chrome.storage.local.set({ queue });
        
        // Show notification
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon48.png',
          title: 'OneShot',
          message: 'Video added to queue'
        });
      }
    });
  }
});
