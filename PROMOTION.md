# Promotion Guide for OneShot

## Social Media Posts

### Twitter/X Thread

**Tweet 1 (Hook):**
> Finally fixed the most annoying thing about YouTube: the 2-5 second gap between videos 🎬
> 
> Built OneShot - a Chrome extension that makes YouTube playlists gapless with one unified progress bar
> 
> Free, open-source, works without API key
> 
> Thread 🧵👇

**Tweet 2 (Problem):**
> The problem with YouTube playlists:
> ❌ 2-5 second gap between videos
> ❌ Ads between every video
> ❌ No unified progress bar
> ❌ Can't share as one link
> 
> It breaks the binge-watching experience

**Tweet 3 (Solution):**
> OneShot fixes all of this:
> ✅ 0ms gap between videos (dual-player prebuffer)
> ✅ Auto-skips ads with static-frame overlay
> ✅ Single progress bar for entire queue
> ✅ Shareable URLs for your queue
> ✅ SponsorBlock integration

**Tweet 4 (How it works):**
> How it works:
> 
> 1. Paste YouTube URLs or select from page
> 2. Click "Play as OneShot"
> 3. Watch gapless with unified progress
> 
> Uses 2 IFrame players - while one plays, the other preloads the next video. Instant swap = 0ms gap

**Tweet 5 (Features):**
> Keyboard shortcuts for power users:
> 
> Space = Play/Pause
> J/L = Rewind/Forward 10s
> K = Cycle speed (0.5x to 2x)
> P/N = Previous/Next video
> M = Mute
> F = Fullscreen
> 
> Never touch your mouse again

**Tweet 6 (CTA):**
> Try it free:
> 🔗 Chrome Web Store: [link]
> 📦 GitHub: [link]
> 🌐 Landing page: [link]
> 
> Built with vanilla JS, YouTube IFrame API, and SponsorBlock
> 
> RT if you hate YouTube gaps! 🚀

### Reddit Posts

**r/youtube:**
> Title: I built a Chrome extension that makes YouTube playlists gapless - no more 2-5 second gaps between videos
> 
> Body:
> Hey everyone,
> 
> I got tired of the gaps between YouTube videos when binge-watching, so I built OneShot - a Chrome extension that:
> 
> - Eliminates the 2-5 second gap between videos using dual-player prebuffer
> - Auto-skips ads with static-frame overlay
> - Integrates SponsorBlock to skip sponsors/intros/outros
> - Shows unified progress bar across entire queue
> - Generates shareable URLs for your queue
> 
> It's completely free, open-source, and works without an API key (uses YouTube's free oEmbed API as fallback).
> 
> How it works: Uses 2 YouTube IFrame players. While one plays, the other preloads the next video. When the first ends, they swap visibility instantly (0ms gap).
> 
> GitHub: [link]
> Chrome Web Store: [link]
> 
> Would love feedback from the community!

**r/chromeextensions:**
> Title: [Release] OneShot - Seamless YouTube Queue Player with dual-player prebuffer, SponsorBlock, and ad-skipping
> 
> Body:
> OneShot transforms YouTube into a Netflix-like experience:
> 
> Features:
> ⚡ Zero-gap playback (dual-player prebuffer)
> 🚫 Smart ad skipping with static-frame overlay
> ✂️ SponsorBlock integration
> 📊 Unified progress bar
> 🔗 Shareable queues
> ⌨️ Full keyboard control
> 
> Tech stack: Vanilla JS, YouTube IFrame API, SponsorBlock API
> 
> Works without API key - uses smart caching and oEmbed fallback
> 
> GitHub: [link]
> Chrome Web Store: [link]

**r/productivity:**
> Title: Tool: Watch educational content 10% faster with this YouTube extension
> 
> Body:
> If you watch educational YouTube content, this extension saves you time by:
> 
> - Eliminating gaps between videos (saves ~5 seconds per video)
> - Auto-skipping sponsors and intros
> - Skipping ads with static-frame overlay
> - Unified progress bar for better time management
> 
> For a 20-video playlist, that's ~100 seconds saved just from gaps, plus all the sponsor/ad time.
> 
> GitHub: [link]
> Chrome Web Store: [link]

### LinkedIn Post

> I'm excited to share OneShot - a Chrome extension I built to solve a common productivity problem: the gaps between YouTube videos.
> 
> When binge-watching educational content or tutorials, those 2-5 second gaps add up. For a 20-video playlist, that's 40-100 seconds of lost time.
> 
> OneShot uses a dual-player prebuffer system to eliminate these gaps completely. While one video plays, the next one preloads in a hidden player. When the first ends, they swap instantly - 0ms gap.
> 
> Key features:
> - Zero-gap playback
> - Auto-skip ads and sponsors
> - Unified progress bar
> - Shareable queues
> - Full keyboard control
> 
> It's free, open-source, and works without an API key using smart caching and fallback mechanisms.
> 
> #Productivity #ChromeExtension #OpenSource #YouTube #Developer

### Hacker News (Show HN)

> Title: Show HN: OneShot - Gapless YouTube queue player with dual-player prebuffer
> 
> Body:
> Hey HN,
> 
> I built OneShot, a Chrome extension that turns any set of YouTube videos into a single, gapless playback experience.
> 
> The core innovation is dual-player prebuffer: while one video plays, the next loads in a hidden IFrame. When the first ends, they swap visibility instantly (0ms gap).
> 
> Features:
> - Zero-gap playback between videos
> - Auto-skip ads with static-frame overlay
> - SponsorBlock integration
> - Unified progress bar across queue
> - Shareable URLs for queues
> - Full keyboard shortcuts
> 
> Tech: Vanilla JS, YouTube IFrame API, SponsorBlock API
> 
> Works without API key using YouTube's free oEmbed API as fallback, with smart caching to reduce repeated calls.
> 
> GitHub: [link]
> Chrome Web Store: [link]
> 
> Would love feedback from the community!

## Email Template (for newsletter)

> Subject: 🎬 Watch YouTube without interruptions - new extension
> 
> Hey [Name],
> 
> I just launched OneShot - a Chrome extension that fixes the most annoying thing about YouTube: the gaps between videos.
> 
> What it does:
> - Eliminates 2-5 second gaps between videos
> - Auto-skips ads and sponsors
> - Shows unified progress bar
> - Shareable queues
> 
> Perfect for educational content, tutorials, or any binge-watching.
> 
> Try it free: [Chrome Web Store link]
> 
> GitHub: [link]
> 
> Let me know what you think!

## Demo Video Script

**Title: Watch YouTube Without Interruptions - OneShot Extension**

**Intro (0:00-0:15):**
- Screen recording of YouTube with gaps
- "You know what's annoying? These gaps between YouTube videos"
- "I built an extension to fix this"

**Problem (0:15-0:45):**
- Show normal YouTube playlist
- Point out gaps, ads, no unified progress
- "For a 20-video playlist, that's 40-100 seconds wasted"

**Solution (0:45-1:30):**
- Show OneShot in action
- Demonstrate gapless playback
- Show unified progress bar
- "Zero gap, one progress bar, seamless experience"

**Features (1:30-2:30):**
- Show ad skipping
- Show SponsorBlock in action
- Show keyboard shortcuts
- Show shareable URL

**How it works (2:30-3:00):**
- Explain dual-player prebuffer
- Show technical diagram or animation
- "While one plays, the other preloads"

**CTA (3:00-3:30):**
- Show Chrome Web Store link
- Show GitHub link
- "Free, open-source, works without API key"
- "Try it now"

## Launch Day Checklist

### Pre-Launch (1 week before)
- [ ] Extension approved on Chrome Web Store
- [ ] Landing page live on Vercel
- [ ] All links updated (GitHub, Vercel, Chrome Web Store)
- [ ] Screenshots created
- [ ] Demo video recorded and edited
- [ ] Social media accounts ready
- [ ] Email newsletter prepared

### Launch Day
- [ ] Post Twitter thread (morning)
- [ ] Post to Reddit (afternoon)
- [ ] Post to LinkedIn (afternoon)
- [ ] Submit to Hacker News (morning PST)
- [ ] Send email newsletter (evening)
- [ ] Share in relevant Discord/Slack communities
- [ ] Respond to all comments/feedback

### Post-Launch (Week 1)
- [ ] Monitor all platforms daily
- [ ] Respond to GitHub issues
- [ ] Respond to Chrome Web Store reviews
- [ ] Create follow-up content (blog post, tutorial)
- [ ] Share user testimonials
- [ ] Plan feature updates based on feedback

## Community Engagement

### Discord/Slack Communities
- r/youtube Discord
- Chrome extension communities
- Developer communities
- Productivity communities

### Forums
- Stack Overflow (for technical questions)
- Chrome extension forums
- Reddit communities

### GitHub
- Enable Issues and Discussions
- Create templates for bug reports and feature requests
- Respond to all issues within 24 hours
- Tag releases properly

## Analytics Tracking

### Key Metrics to Track
- Chrome Web Store: Installs, active users, ratings
- GitHub: Stars, forks, issues, traffic
- Landing page: Visitors, conversion rate
- Social media: Engagement, clicks

### Tools
- Chrome Web Store Dashboard (built-in)
- GitHub Insights (built-in)
- Google Analytics (landing page)
- Twitter Analytics
- Reddit post stats

## Follow-up Content Ideas

1. **Technical Deep-Dive**: "How dual-player prebuffer works"
2. **Tutorial**: "Building your first Chrome extension"
3. **Case Study**: "From idea to 10,000 users"
4. **Feature Spotlight**: "SponsorBlock integration"
5. **User Stories**: "How OneShot saved me time"

## Press Outreach

### Tech Blogs
- The Verge
- TechCrunch
- Lifehacker
- MakeUseOf
- How-To Geek

### Developer Blogs
- Hacker Noon
- Dev.to
- Medium publications
- CSS-Tricks

### Email Template for Press
> Subject: New Chrome extension eliminates YouTube video gaps
> 
> Hi [Name],
> 
> I wanted to share OneShot, a new Chrome extension that transforms YouTube into a seamless viewing experience.
> 
> Key innovation: Dual-player prebuffer eliminates the 2-5 second gap between videos by preloading the next video while the current one plays.
> 
> Features:
> - Zero-gap playback
> - Auto-skip ads and sponsors
> - Unified progress bar
> - Shareable queues
> 
> Free, open-source, works without API key.
> 
> Would you be interested in covering this?
> 
> Links:
> Chrome Web Store: [link]
> GitHub: [link]
> Landing page: [link]
> 
> Thanks,
> [Your name]

## Ongoing Promotion

### Weekly
- Share user testimonials
- Post tips/tricks
- Engage with community

### Monthly
- Feature updates
- Blog posts
- Community spotlights

### Quarterly
- Major feature releases
- User surveys
- Analytics review

## Budget (Optional)

If you want to accelerate growth:
- **Reddit Ads**: $50-100 for targeted promotion
- **Twitter Ads**: $50-100 for tech audience
- **Sponsorships**: $100-500 for YouTube tech channels
- **Product Hunt**: Free but requires preparation

## Success Metrics

### Month 1 Goals
- 1,000+ installs
- 4.5+ star rating
- 100+ GitHub stars
- 10,000+ landing page visitors

### Month 3 Goals
- 5,000+ installs
- 4.5+ star rating
- 500+ GitHub stars
- 50,000+ landing page visitors

### Month 6 Goals
- 20,000+ installs
- 4.5+ star rating
- 1,000+ GitHub stars
- 100,000+ landing page visitors
