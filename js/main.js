document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  const toast = document.getElementById('toast');

  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightboxContent');
  const lightboxFrame = document.getElementById('lightboxFrame');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const syncScrollLock = () => {
    const isMenuOpen = mobileDrawer && mobileDrawer.classList.contains('open');
    const isLightboxOpen = lightbox && lightbox.classList.contains('open');
    document.body.style.overflow = isMenuOpen || isLightboxOpen ? 'hidden' : '';
  };

  // 1. Состояние шапки и активного раздела при скролле
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', scrollTop > 24);
    }

    let currentId = '';
    sections.forEach((section) => {
      const top = section.offsetTop - 160;
      const height = section.offsetHeight;
      if (scrollTop >= top && scrollTop < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === currentId);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Мобильное меню
  if (burgerBtn && mobileDrawer) {
    const toggleMenu = (forceState) => {
      const isOpen = typeof forceState === 'boolean' ? forceState : !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', isOpen);
      burgerBtn.classList.toggle('open', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      syncScrollLock();
    };

    burgerBtn.addEventListener('click', () => toggleMenu());
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) toggleMenu(false);
    });
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => toggleMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 940 && mobileDrawer.classList.contains('open')) {
        toggleMenu(false);
      }
    });
  }

  // 3. Надежное появление блоков при скролле (2D без 3D)
  const revealItems = document.querySelectorAll('.reveal-up, .reveal-scale, .stagger-group');
  const showAllVisible = () => {
    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80) {
        el.classList.add('is-visible');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '60px 0px 60px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
    showAllVisible();
    window.addEventListener('scroll', showAllVisible, { passive: true });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Копирование почты и HEX-цветов с fallback
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2200);
  };

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };

  const copyText = async (text, label) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        showToast(label || ('Скопировано: ' + text));
        return;
      } catch {
        // переход на fallback
      }
    }
    if (fallbackCopy(text)) {
      showToast(label || ('Скопировано: ' + text));
    } else {
      showToast('Значение: ' + text);
    }
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy');
      if (val) copyText(val, 'Почта скопирована: ' + val);
    });
  });

  document.querySelectorAll('.swatch[data-color]').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      const hex = swatch.getAttribute('data-color');
      if (hex) copyText(hex, 'Цвет ' + hex + ' скопирован');
    });
  });

  // 5. Лайтбокс для просмотра макетов
  const cropClasses = ['crop-pack-top', 'crop-pack-bottom', 'crop-poly-top', 'crop-poly-bottom'];

  const openLightbox = (src, caption, cropType) => {
    if (!lightbox || !lightboxImg || !lightboxFrame) return;

    cropClasses.forEach((cls) => lightboxFrame.classList.remove(cls));
    if (cropType) {
      lightboxFrame.classList.add('crop-' + cropType);
    }

    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    syncScrollLock();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    syncScrollLock();
  };

  document.querySelectorAll('.lightbox-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const src = trigger.getAttribute('data-src');
      const caption = trigger.getAttribute('data-caption');
      const cropType = trigger.getAttribute('data-crop');
      if (src) openLightbox(src, caption, cropType);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target === lightboxContent) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) {
        closeLightbox();
      } else if (mobileDrawer && mobileDrawer.classList.contains('open')) {
        mobileDrawer.classList.remove('open');
        if (burgerBtn) {
          burgerBtn.classList.remove('open');
          burgerBtn.setAttribute('aria-expanded', 'false');
        }
        syncScrollLock();
      }
    }
  });

  window.addEventListener('pageshow', () => {
    document.body.style.overflow = '';
  });
});
