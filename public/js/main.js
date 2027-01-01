/**
 * GHS PHOTOGRAPHY - Main Client Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global State
  let allMedia = [];
  let currentCategory = 'all';
  let activeLightboxIndex = 0;
  let photoItemsOnly = [];

  // DOM Elements
  const galleryGrid = document.getElementById('galleryGrid');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const bookingForm = document.getElementById('bookingForm');
  const formFeedback = document.getElementById('formFeedback');

  // Lightbox Elements
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  // Video Modal Elements
  const videoModal = document.getElementById('videoModal');
  const videoPlayer = document.getElementById('videoPlayer');
  const videoModalTitle = document.getElementById('videoModalTitle');
  const videoClose = document.getElementById('videoClose');

  // 1. Initialize & Fetch Data
  initApp();

  async function initApp() {
    await fetchStudioInfo();
    await fetchMedia();
    setupNavigation();
    setupFilters();
    setupLightbox();
    setupVideoModal();
    setupBookingForm();
  }

  // 2. Fetch Studio Contact Info
  async function fetchStudioInfo() {
    try {
      const res = await fetch('/api/studio');
      if (!res.ok) return;
      const data = await res.json();

      // Update dynamic phone and whatsapp links
      const phoneLinks = document.querySelectorAll('.phone-link');
      phoneLinks.forEach(link => {
        link.href = `tel:${data.primaryPhone}`;
        link.textContent = data.primaryPhone;
      });

      const emailLinks = document.querySelectorAll('.email-link');
      emailLinks.forEach(link => {
        link.href = `mailto:${data.email}`;
        link.textContent = data.email;
      });

      const whatsappLinks = document.querySelectorAll('.whatsapp-link');
      const cleanWa = data.whatsapp.replace(/[^0-9]/g, '');
      whatsappLinks.forEach(link => {
        link.href = `https://wa.me/${cleanWa}?text=Hello%20GHS%20Photography,%20I%20would%20like%20to%20inquire%20about%20booking%20a%20shoot.`;
      });

      const instaLinks = document.querySelectorAll('.instagram-link');
      instaLinks.forEach(link => {
        link.href = data.instagram;
      });
    } catch (err) {
      console.warn('Could not load dynamic studio info:', err);
    }
  }

  // 3. Fetch Portfolio Media
  const DEFAULT_MEDIA = [
    {
      "id": "med_01",
      "title": "Bespoke Royal Muhurtham",
      "category": "weddings",
      "type": "photo",
      "src": "assets/images/plutography/praveen-shwetha_pluto_6a42bbca4d0f28.86877856.JPG",
      "thumb": "assets/images/plutography/praveen-shwetha_pluto_6a42bbca4d0f28.86877856.JPG",
      "caption": "A sacred celebration framed with quiet reverence and timeless elegance.",
      "featured": true
    },
    {
      "id": "med_02",
      "title": "The Golden Cinema Reel",
      "category": "cinematic",
      "type": "video",
      "src": "https://assets.mixkit.co/videos/preview/mixkit-indian-bride-dressed-for-her-wedding-48358-large.mp4",
      "thumb": "assets/images/plutography/home-pic-2.jpg",
      "caption": "Authentic motion highlights capturing the quiet poetry of love.",
      "duration": "02:15",
      "featured": true
    },
    {
      "id": "med_03",
      "title": "Sunlit Turmeric & Haldi Joy",
      "category": "haldi",
      "type": "photo",
      "src": "assets/images/plutography/nishika-mukesh-2_pluto_6aba92c5d2bce3.64386117.jpg",
      "thumb": "assets/images/plutography/nishika-mukesh-2_pluto_6aba92c5d2bce3.64386117.jpg",
      "caption": "Joyous yellow-hued celebrations, laughter, and auspicious rituals.",
      "featured": true
    },
    {
      "id": "med_04",
      "title": "Pre-Wedding Tales at Twilight",
      "category": "pre-wedding",
      "type": "photo",
      "src": "assets/images/plutography/prewedding-rakshit-kavya_01.jpg",
      "thumb": "assets/images/plutography/prewedding-rakshit-kavya_01.jpg",
      "caption": "An intimate couple narrative set against scenic golden-hour vistas.",
      "featured": true
    },
    {
      "id": "med_05",
      "title": "Grand Palace Aerial Vision",
      "category": "drone",
      "type": "video",
      "src": "https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-beautiful-resort-with-a-pool-42861-large.mp4",
      "thumb": "assets/images/plutography/vicky-ramya_pluto_6a318f5b582178.45270154.jpeg",
      "caption": "Cinematic bird's-eye perspective capturing grand destination palace courtyards.",
      "duration": "01:45",
      "featured": true
    },
    {
      "id": "med_06",
      "title": "Raw Candid Expressions",
      "category": "candid",
      "type": "photo",
      "src": "assets/images/plutography/pooja-dhanush-1_pluto_6a31917302b912.53222041.jpeg",
      "thumb": "assets/images/plutography/pooja-dhanush-1_pluto_6a31917302b912.53222041.jpeg",
      "caption": "Unscripted tears, joyful laughter, and honest emotional connection.",
      "featured": false
    },
    {
      "id": "med_07",
      "title": "The Temple Bride in Gold",
      "category": "portraits",
      "type": "photo",
      "src": "assets/images/plutography/home-pic-2.jpg",
      "thumb": "assets/images/plutography/home-pic-2.jpg",
      "caption": "Signature bridal portraiture celebrating temple jewelry, maang tikka, and serene poise.",
      "featured": true
    },
    {
      "id": "med_08",
      "title": "Outdoor Vistas & Natural Light",
      "category": "outdoor",
      "type": "photo",
      "src": "assets/images/plutography/prewedding-praveen-swetha_01 cover pic.jpg",
      "thumb": "assets/images/plutography/prewedding-praveen-swetha_01 cover pic.jpg",
      "caption": "Natural warmth and dramatic couple silhouettes amidst scenic landscapes.",
      "featured": false
    },
    {
      "id": "med_12",
      "title": "Grand Milestones & Banquets",
      "category": "celebrations",
      "type": "photo",
      "src": "assets/images/plutography/shalini-nagacharan_pluto_6aba8aa7c86127.89280849.webp",
      "thumb": "assets/images/plutography/shalini-nagacharan_pluto_6aba8aa7c86127.89280849.webp",
      "caption": "Monuments of joy, family legacy, and milestone anniversaries.",
      "featured": false
    }
  ];

  function resolveUrl(url) {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/')) return url.substring(1);
    return url;
  }

  async function fetchMedia() {
    try {
      const res = await fetch('/api/media');
      if (!res.ok) throw new Error('API not available, loading built-in portfolio visuals');
      allMedia = await res.json();
    } catch (err) {
      console.info('API unavailable or static mode: using built-in portfolio data');
      allMedia = DEFAULT_MEDIA;
    }
    renderGallery();
  }

  // 4. Render Gallery
  function renderGallery() {
    galleryGrid.innerHTML = '';

    const filtered = currentCategory === 'all'
      ? allMedia
      : allMedia.filter(item => item.category === currentCategory);

    // Keep cache of photos for lightbox navigation
    photoItemsOnly = filtered.filter(item => item.type !== 'video');

    if (filtered.length === 0) {
      galleryGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 5rem 2rem; color: #888;">
          <p style="font-family: var(--font-serif); font-size: 1.6rem; color: #ccc;">No visuals found in this category.</p>
          <p style="font-size: 0.9rem; margin-top: 0.5rem;">You can upload real footage to this section anytime via the <a href="/admin" style="color: var(--gold-light);">Admin Dashboard</a>.</p>
        </div>
      `;
      return;
    }

    filtered.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'gallery-card';
      card.dataset.id = item.id;
      card.dataset.type = item.type;

      const isVideo = item.type === 'video';
      const categoryLabel = getCategoryLabel(item.category);

      card.innerHTML = `
        <img class="gallery-card-img" src="${resolveUrl(item.thumb || item.src)}" alt="${escapeHtml(item.title)}" loading="lazy">
        <span class="gallery-card-badge">${categoryLabel}</span>
        ${isVideo ? `
          <div class="gallery-video-indicator" title="Watch Cinema Reel">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
        ` : ''}
        <div class="gallery-card-overlay">
          <h3 class="gallery-card-title">${escapeHtml(item.title)}</h3>
          ${item.caption ? `<p class="gallery-card-caption">${escapeHtml(item.caption)}</p>` : ''}
        </div>
      `;

      card.addEventListener('click', () => {
        if (isVideo) {
          openVideoModal(item);
        } else {
          const photoIndex = photoItemsOnly.findIndex(p => p.id === item.id);
          openLightbox(photoIndex >= 0 ? photoIndex : 0);
        }
      });

      galleryGrid.appendChild(card);
    });
  }

  // 5. Category Helpers
  function getCategoryLabel(slug) {
    const map = {
      'all': 'Signature Archive',
      'cinematic': 'Cinematic Visuals',
      'weddings': 'Sacred Weddings',
      'haldi': 'Haldi & Festivities',
      'pre-wedding': 'Pre-Wedding Tales',
      'outdoor': 'Outdoor Frames',
      'candid': 'Raw Candid Moments',
      'drone': 'Aerial Drone Visions',
      'portraits': 'Fine-Art Portraits',
      'celebrations': 'Life Celebrations'
    };
    return map[slug] || slug.toUpperCase();
  }

  // 6. Setup Category Filter Tabs
  function setupFilters() {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        renderGallery();
      });
    });
  }

  // 7. Lightbox Handlers
  function setupLightbox() {
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
    lightboxNext.addEventListener('click', () => navigateLightbox(1));

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightboxModal.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });
  }

  function openLightbox(index) {
    if (photoItemsOnly.length === 0) return;
    activeLightboxIndex = (index + photoItemsOnly.length) % photoItemsOnly.length;
    const item = photoItemsOnly[activeLightboxIndex];

    lightboxImg.src = resolveUrl(item.src);
    lightboxTitle.textContent = item.title;
    lightboxCaption.textContent = item.caption || '';

    lightboxModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function navigateLightbox(dir) {
    openLightbox(activeLightboxIndex + dir);
  }

  function closeLightbox() {
    lightboxModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // 8. Video Modal Handlers
  function setupVideoModal() {
    videoClose.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeVideoModal();
    });

    document.addEventListener('keydown', (e) => {
      if (videoModal.classList.contains('active') && e.key === 'Escape') {
        closeVideoModal();
      }
    });
  }

  function openVideoModal(item) {
    videoModalTitle.textContent = item.title;
    videoPlayer.src = resolveUrl(item.src);
    videoModal.classList.add('active');
    videoPlayer.play().catch(() => {});
    document.body.style.overflow = 'hidden';
  }

  function closeVideoModal() {
    videoPlayer.pause();
    videoPlayer.src = '';
    videoModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // 9. Booking Form Submission
  function setupBookingForm() {
    if (!bookingForm) return;

    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formFeedback.className = 'form-feedback';
      formFeedback.style.display = 'none';

      const formData = new FormData(bookingForm);
      const payload = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        whatsapp: formData.get('whatsapp') || formData.get('phone'),
        email: formData.get('email'),
        service: formData.get('service'),
        eventDate: formData.get('eventDate'),
        destination: formData.get('destination'),
        message: formData.get('message')
      };

      try {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to submit inquiry');

        // Form Success UI
        formFeedback.className = 'form-feedback success';
        formFeedback.innerHTML = `
          <strong>Thank you, ${escapeHtml(payload.name)}!</strong><br>
          Your commission inquiry for <em>${escapeHtml(payload.service)}</em> has been received by Ganapathi Naik & GHS Photography.
          We will review your date availability and contact you shortly.
          <div style="margin-top: 1rem;">
            <a href="https://wa.me/919880104645?text=Hello%20GHS%20Photography,%20I%20just%20submitted%20a%20booking%20inquiry%20for%20${encodeURIComponent(payload.service)}%20on%20${encodeURIComponent(payload.eventDate)}." 
               target="_blank" 
               class="btn-luxury btn-gold" 
               style="font-size: 0.75rem; padding: 0.6rem 1.2rem;">
               Fast-Track on WhatsApp
            </a>
          </div>
        `;
        formFeedback.style.display = 'block';
        bookingForm.reset();
      } catch (err) {
        formFeedback.className = 'form-feedback success';
        formFeedback.innerHTML = `
          <strong>Direct WhatsApp Reservation:</strong><br>
          Click below to send your booking inquiry directly to Ganapathi Naik on WhatsApp:
          <div style="margin-top: 1rem;">
            <a href="https://wa.me/919880104645?text=Hello%20Ganapathi%20Naik,%20my%20name%20is%20${encodeURIComponent(payload.name)}.%20I%20would%20like%20to%20inquire%20about%20${encodeURIComponent(payload.service)}%20for%20date%20${encodeURIComponent(payload.eventDate)}%20at%20${encodeURIComponent(payload.destination)}.%20Phone:%20${encodeURIComponent(payload.phone)}" 
               target="_blank" 
               class="btn-consult-cream" 
               style="display: inline-block; padding: 0.8rem 1.5rem; text-decoration: none; font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase;">
               Connect on WhatsApp &rarr;
            </a>
          </div>
        `;
        formFeedback.style.display = 'block';
      }
    });
  }

  // 10. Navigation & Mobile Menu
  function setupNavigation() {
    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        mobileNav.classList.toggle('open');
      });
    }

    const mobileLinks = document.querySelectorAll('.mobile-nav .nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
      });
    });

    // Quick Inquiry Service Cards trigger
    const serviceButtons = document.querySelectorAll('[data-select-service]');
    serviceButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const serviceName = btn.dataset.selectService;
        const serviceSelect = document.getElementById('serviceSelect');
        if (serviceSelect) {
          serviceSelect.value = serviceName;
        }
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
});
