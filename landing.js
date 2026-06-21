// Landing page interactivity

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Navbar background on scroll
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (window.scrollY > 50) {
    navbar.style.background = 'rgba(10, 10, 10, 0.98)';
  } else {
    navbar.style.background = 'rgba(10, 10, 10, 0.95)';
  }
});

// Animate elements on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe feature cards
document.querySelectorAll('.feature-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(card);
});

// Observe install cards
document.querySelectorAll('.install-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(card);
});

// Mockup animation
const mockupProgressBar = document.querySelector('.mockup-progress-bar');
let progress = 40;
let direction = 1;

setInterval(() => {
  progress += direction * 0.5;
  if (progress >= 60 || progress <= 20) {
    direction *= -1;
  }
  mockupProgressBar.style.width = `${progress}%`;
}, 100);

// Add to Chrome Web Store button (when available)
const chromeWebStoreBtn = document.querySelector('.install-card .btn.primary');
if (chromeWebStoreBtn) {
  chromeWebStoreBtn.addEventListener('click', () => {
    alert('Chrome Web Store listing coming soon! For now, use manual install.');
  });
}
