# Deployment Guide

## 1. Upload to GitHub

### Step 1: Create GitHub Repository
1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top-right corner
3. Select "New repository"
4. Name it: `ytextension` or `oneshot-youtube-queue-player`
5. Description: "Seamless YouTube Queue Player - Turn any set of YouTube videos into gapless playback"
6. Make it Public (for Chrome Web Store requirement)
7. Click "Create repository"

### Step 2: Push to GitHub
Run these commands in your terminal:

```bash
# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/ytextension.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Update Repository Settings
1. Go to your repository on GitHub
2. Click "Settings" tab
3. Add repository description and topics: `youtube`, `extension`, `chrome-extension`, `playlist`, `queue`
4. Enable "Issues" and "Discussions" for community engagement

## 2. Host Landing Page on Vercel

### Step 1: Install Vercel CLI (Optional)
```bash
npm install -g vercel
```

### Step 2: Deploy via Vercel Dashboard
1. Go to [Vercel](https://vercel.com) and sign in
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - Framework Preset: "Other"
   - Root Directory: `./`
   - Build Command: (leave empty)
   - Output Directory: `./`
5. Click "Deploy"

### Step 3: Configure Domain
1. After deployment, go to Project Settings
2. Click "Domains"
3. Add custom domain (e.g., `oneshot.app`)
4. Update DNS records as instructed by Vercel

### Step 4: Update Links
Update these files with your actual domain:
- `landing.html` - Update GitHub links and download links
- `README.md` - Update homepage URL
- `STORE_LISTING.md` - Update privacy policy and homepage URLs

## 3. Publish to Chrome Web Store

### Step 1: Prepare Extension Package
1. Create a ZIP file of the extension files:
   - manifest.json
   - popup.html, popup.css, popup.js
   - overlay.html, styles.css
   - content.js
   - background.js
   - icons/ folder
   - (Exclude: landing files, README, etc.)

2. Name it: `oneshot-extension.zip`

### Step 2: Create Screenshots
Use the guide in `STORE_LISTING.md` to create 5 screenshots (1280x800):
- Main interface
- Queue building
- Keyboard shortcuts
- Ad skipping
- SponsorBlock

### Step 3: Create Store Listing
1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Click "Add new item"
3. Upload the ZIP file
4. Fill in store listing (use `STORE_LISTING.md` as reference)
5. Upload screenshots
6. Upload promotional images (optional):
   - Small tile: 440x280
   - Large tile: 920x680
   - Marquee: 1280x600

### Step 4: Privacy Policy
Create a simple privacy policy page on your Vercel site:
```html
<!DOCTYPE html>
<html>
<head>
  <title>Privacy Policy - OneShot</title>
</head>
<body>
  <h1>Privacy Policy</h1>
  <p>OneShot does not collect any personal data.</p>
  <p>All data is stored locally on your device.</p>
  <p>We only use:</p>
  <ul>
    <li>YouTube Data API (optional) for video metadata</li>
    <li>SponsorBlock API for segment skipping</li>
    <li>Chrome Storage for queue and cache</li>
  </ul>
</body>
</html>
```

### Step 5: Pay Developer Fee
- One-time $5 USD fee
- Required for all Chrome Web Store developers

### Step 6: Submit for Review
- Submit your extension
- Review typically takes 3-7 days
- You'll receive email when approved

## 4. Promotion Strategy

### Social Media
Create posts on:
- **Twitter/X**: Thread about features, demo video
- **Reddit**: r/youtube, r/chromeextensions, r/productivity
- **Hacker News**: Show HN post
- **LinkedIn**: Professional announcement
- **YouTube**: Demo video showing features

### Content Marketing
- **Blog Post**: "How I Built a Gapless YouTube Player"
- **Tutorial**: "How to Create Chrome Extensions"
- **Case Study**: Technical deep-dive on dual-player prebuffer

### Community Engagement
- **GitHub Issues**: Encourage feature requests
- **Discord Server**: Create community for users
- **Chrome Extension Communities**: Post in relevant forums

### Launch Day Checklist
- [ ] Extension approved on Chrome Web Store
- [ ] Landing page live on Vercel
- [ ] Social media posts scheduled
- [ ] Demo video created and uploaded
- [ ] Blog post published
- [ ] Reddit posts ready
- [ ] Email newsletter (if you have one)

### Post-Launch
- Monitor Chrome Web Store reviews
- Respond to GitHub issues
- Track analytics (Chrome Web Store provides stats)
- Iterate based on user feedback

## 5. Analytics & Monitoring

### Chrome Web Store Analytics
- Install count
- Active users
- Ratings and reviews
- Geographic distribution

### Landing Page Analytics
- Add Google Analytics to landing.html
- Track: visitors, sign-ups, downloads
- Monitor conversion rate

### GitHub Analytics
- Stars, forks, watchers
- Issue and PR activity
- Traffic to repository

## Quick Start Commands

```bash
# Initialize git (already done)
git init

# Add files (already done)
git add .

# Commit (already done)
git commit -m "Initial commit"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/ytextension.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Next Steps

1. **Replace placeholders** in landing.html with your actual GitHub username
2. **Create GitHub repository** and push code
3. **Deploy landing page** to Vercel
4. **Create screenshots** for Chrome Web Store
5. **Submit to Chrome Web Store** (requires $5 fee)
6. **Launch promotion campaign** once approved

## Support

For issues or questions:
- Create GitHub issue
- Check README.md for troubleshooting
- Review Chrome Web Store developer documentation
