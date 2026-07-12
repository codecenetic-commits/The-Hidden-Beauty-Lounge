const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const navBar = document.querySelector('.nav-bar');
const revealItems = document.querySelectorAll('.reveal');
const trustValues = document.querySelectorAll('.trust-value');
const form = document.getElementById('booking-form');
const lightbox = document.getElementById('lightbox');
const lightboxContent = document.querySelector('.lightbox-content');
const lightboxClose = document.querySelector('.lightbox-close');
const comparisonSliders = document.querySelectorAll('.comparison-slider');
const galleryCards = document.querySelectorAll('.gallery-card');

const attachVideoPosters = () => {
  document.querySelectorAll('.gallery-card video').forEach((video) => {
    const capturePoster = () => {
      if (!video.videoWidth || !video.videoHeight) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) return;
      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const posterUrl = canvas.toDataURL('image/jpeg', 0.92);
        video.setAttribute('poster', posterUrl);
        video.pause();
      } catch (error) {
        video.setAttribute('poster', 'gallery03.jpg');
      }
    };

    const onReady = () => {
      if (video.currentTime === 0) {
        video.currentTime = 0.2;
      }
    };

    const onSeeked = () => {
      capturePoster();
      video.removeEventListener('seeked', onSeeked);
    };

    video.addEventListener('loadeddata', onReady, { once: true });
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', () => {
      video.setAttribute('poster', 'gallery03.jpg');
    }, { once: true });
    video.load();
  });
};

const setActiveNav = () => {
  const sections = [...document.querySelectorAll('main section[id]')];
  const scrollPosition = window.scrollY + 160;

  sections.forEach((section) => {
    const link = document.querySelector(`.nav-links a[href="#${section.id}"]`);
    if (!link) return;
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;

    if (scrollPosition >= top && scrollPosition < bottom) {
      document.querySelectorAll('.nav-links a').forEach((item) => item.classList.remove('active'));
      link.classList.add('active');
    }
  });
};

navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-links a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

window.addEventListener('scroll', () => {
  navBar?.classList.toggle('scrolled', window.scrollY > 20);
  setActiveNav();
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.classList.contains('reveal') && entry.target.querySelector('.trust-value')) {
          animateCounters();
        }
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

revealItems.forEach((item) => observer.observe(item));

const animateCounters = () => {
  trustValues.forEach((value, index) => {
    const target = parseFloat(value.dataset.count || '0');
    const isDecimal = target % 1 !== 0;
    const duration = 1200;
    const startTime = performance.now();

    const step = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = isDecimal ? (target * eased).toFixed(1) : Math.round(target * eased);
      value.textContent = isDecimal ? `${currentValue}` : `${currentValue}+`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        value.textContent = isDecimal ? `${target.toFixed(1)}` : `${target}+`;
      }
    };

    requestAnimationFrame(step);
  });
};

comparisonSliders.forEach((slider) => {
  const range = slider.querySelector('input');
  const beforeImage = slider.querySelector('.before-image');
  const afterImage = slider.querySelector('.after-image');
  const divider = slider.querySelector('.slider-divider');

  range?.addEventListener('input', (event) => {
    const value = event.target.value;
    beforeImage.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    afterImage.style.clipPath = `inset(0 0 0 ${value}%)`;
    divider.style.left = `${value}%`;
  });
});

galleryCards.forEach((card) => {
  card.addEventListener('click', () => {
    const mediaType = card.dataset.type;
    const mediaSrc = card.dataset.media;
    const content = mediaType === 'video'
      ? `<video autoplay muted loop playsinline controls><source src="${mediaSrc}" type="video/mp4" /></video>`
      : `<img src="${mediaSrc}" alt="Gallery preview" />`;
    lightboxContent.innerHTML = content;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});

lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeLightbox();
});

function closeLightbox() {
  lightbox?.classList.remove('open');
  lightbox?.setAttribute('aria-hidden', 'true');
  lightboxContent.innerHTML = '';
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const name = formData.get('name')?.toString().trim() || 'Guest';
  const phone = formData.get('phone')?.toString().trim() || '';
  const email = formData.get('email')?.toString().trim() || '';
  const service = formData.get('service')?.toString().trim() || 'Beauty consultation';
  const date = formData.get('date')?.toString().trim() || '';
  const time = formData.get('time')?.toString().trim() || '';
  const message = formData.get('message')?.toString().trim() || '';

  const text = `Hello The Hidden Beauty Lounge, I would like to book an appointment.\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nService: ${service}\nPreferred Date: ${date}\nPreferred Time: ${time}\nMessage: ${message}`;
  const encoded = encodeURIComponent(text);
  window.location.href = `https://wa.me/97377555577?text=${encoded}`;
});

attachVideoPosters();
setActiveNav();
