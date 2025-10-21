/* Minimal JS for interactions:
   - mobile nav toggle
   - theme toggle with localStorage
   - back-to-top button
   - simple service modal
   - testimonials carousel
   - certificate lightbox
   - contact form submission (Formspree) client feedback
*/

(() => {
  // Utilities
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));

  // Year
  const yearEl = $('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Nav toggle
  const navToggle = $('#nav-toggle');
  const navList = $('#nav-list');
  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navList.style.display = expanded ? '' : 'flex';
    });
  }

  // Theme toggle
  const themeToggle = $('#theme-toggle');
  const setTheme = (t) => {
    if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    if (themeToggle) themeToggle.setAttribute('aria-pressed', t === 'dark');
  };
  const stored = localStorage.getItem('site-theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  setTheme(stored);
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      setTheme(next);
      localStorage.setItem('site-theme', next);
      themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
    });
  }

  // Back to top
  const backToTop = $('#back-to-top');
  window.addEventListener('scroll', () => {
    if (!backToTop) return;
    if (window.scrollY > 300) backToTop.classList.add('show'); else backToTop.classList.remove('show');
  });
  if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));

  // Smooth scroll for nav links
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#')) {
        const el = document.querySelector(href);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
    });
  });

  // Services modal content map
  const serviceDetails = {
    'service-isi': {
      title: 'ISI Mark Certification',
      html: `<p>End-to-end support for ISI certification: product testing, documentation, application filing, and liaison with testing labs.</p>
             <ul><li>Sample preparation</li><li>Test lab coordination</li><li>Technical file creation</li></ul>`
    },
    'service-crs': {
      title: 'CRS Registration',
      html: `<p>CRS registration assistance for consumer product safety compliances and related documentation.</p>`
    },
    'service-fmcs': { title: 'FMCS Certification', html: `<p>Factory & manufacturing compliance scheme advisory — audits and process checklists.</p>` },
    'service-fssai': { title: 'FSSAI Registration', html: `<p>FSSAI registration and labeling consultation for food businesses.</p>` },
    'service-noc': { title: 'Ground Water NOC', html: `<p>Support to prepare and submit applications to obtain Ground Water NOC and related environmental documentation.</p>` },
    'service-docs': { title: 'Document Consultation', html: `<p>Templates, application drafting, and follow-ups with authorities.</p>` }
  };

  // Modal open/close
  const modal = $('#modal');
  const modalBody = $('#modal-body');
  const modalClose = modal?.querySelector('.modal-close');
  $$('.open-service').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = btn.dataset.target;
      const data = serviceDetails[target];
      if (!data) return;
      modalBody.innerHTML = `<h3>${data.title}</h3>${data.html}`;
      modal.setAttribute('aria-hidden', 'false');
    });
  });
  if (modalClose) modalClose.addEventListener('click', () => modal.setAttribute('aria-hidden','true'));
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.setAttribute('aria-hidden','true'); });

  // Reviews carousel (simple)
  const reviews = $$('.review');
  let rIndex = 0;
  const showReview = (i) => {
    reviews.forEach((r, idx) => r.classList.toggle('active', idx === i));
  };
  showReview(rIndex);
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  if (prevBtn) prevBtn.addEventListener('click', () => { rIndex = (rIndex-1+reviews.length)%reviews.length; showReview(rIndex); });
  if (nextBtn) nextBtn.addEventListener('click', () => { rIndex = (rIndex+1)%reviews.length; showReview(rIndex); });
  // auto cycle
  setInterval(()=>{ rIndex=(rIndex+1)%reviews.length; showReview(rIndex); }, 8000);

  // Certificates lightbox
  const lightbox = $('#lightbox'), lbImg = $('#lightbox-img'), lbCaption = $('#lightbox-caption');
  $$('.cert').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (!img) return;
      lbImg.src = img.getAttribute('data-src') || img.src;
      lbCaption.textContent = card.querySelector('figcaption')?.textContent || '';
      lightbox.setAttribute('aria-hidden','false');
    });
  });
  const lbClose = document.querySelector('.lightbox-close');
  if (lbClose) lbClose.addEventListener('click', ()=>lightbox.setAttribute('aria-hidden','true'));
  if (lightbox) lightbox.addEventListener('click', (e)=>{ if (e.target === lightbox) lightbox.setAttribute('aria-hidden','true'); });

  // Lazy-load images (basic)
  const lazyImgs = $$('img[data-src]');
  const lazyLoad = (img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); };
  if ('IntersectionObserver' in window && lazyImgs.length) {
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(e => {
        if (e.isIntersecting) { lazyLoad(e.target); o.unobserve(e.target); }
      });
    }, {rootMargin:'200px'});
    lazyImgs.forEach(i => obs.observe(i));
  }

  // Contact form handling (simple UX)
  const form = $('#contact-form');
  const formStatus = $('#form-status');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.textContent = 'Sending...';
      const data = new FormData(form);
      // Basic client-side validation
      if (!data.get('name') || !data.get('email') || !data.get('message')) {
        formStatus.textContent = 'Please fill all required fields.';
        return;
      }
      // Send to Formspree
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          formStatus.textContent = 'Thank you — message sent.';
          form.reset();
        } else {
          const json = await res.json();
          formStatus.textContent = (json?.error) ? json.error : 'Submission failed. Please try email.';
        }
      } catch (err) {
        formStatus.textContent = 'Network error. Please try again or email directly.';
      }
    });
  }

  // Accessibility: focus trap for modal (basic)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && modal.getAttribute('aria-hidden') === 'false') modal.setAttribute('aria-hidden','true');
      if (lightbox && lightbox.getAttribute('aria-hidden') === 'false') lightbox.setAttribute('aria-hidden','true');
    }
  });

})();
