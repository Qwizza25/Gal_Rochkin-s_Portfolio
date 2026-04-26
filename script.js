/* --- מערכת החלפת מצב תצוגה --- */
    const themeBtn = document.getElementById('theme-btn');
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    
    if (savedTheme === 'light' || (!savedTheme && systemPrefersLight)) {
      document.documentElement.setAttribute('data-theme', 'light');
      themeBtn.innerHTML = 'מצב כהה 🌙';
    }

    themeBtn.addEventListener('click', () => {
      if (document.documentElement.getAttribute('data-theme') === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
        themeBtn.innerHTML = 'מצב בהיר ☀️';
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
        themeBtn.innerHTML = 'מצב כהה 🌙';
      }
    });

    /* --- תפריט נגישות --- */
    const accessibilityToggle = document.getElementById('accessibility-toggle');
    const accessibilityPanel = document.getElementById('accessibility-panel');
    const accessibilityClose = document.getElementById('accessibility-close');
    const accessibilityButtons = document.querySelectorAll('[data-accessibility-action]');
    const accessibilityState = JSON.parse(localStorage.getItem('accessibilityState') || '{}');
    const accessibilityClasses = {
      highContrast: 'accessibility-high-contrast',
      underlineLinks: 'accessibility-underline-links',
      readableFont: 'accessibility-readable-font',
      pauseMotion: 'accessibility-pause-motion',
      normalCursor: 'accessibility-normal-cursor'
    };
    const fontClasses = ['accessibility-font-large', 'accessibility-font-xlarge'];

    const saveAccessibilityState = () => {
      localStorage.setItem('accessibilityState', JSON.stringify(accessibilityState));
    };

    const updateAccessibilityButtons = () => {
      accessibilityButtons.forEach(button => {
        const action = button.dataset.accessibilityAction;
        const isActive =
          (action === 'high-contrast' && accessibilityState.highContrast) ||
          (action === 'underline-links' && accessibilityState.underlineLinks) ||
          (action === 'readable-font' && accessibilityState.readableFont) ||
          (action === 'pause-motion' && accessibilityState.pauseMotion) ||
          (action === 'normal-cursor' && accessibilityState.normalCursor);

        button.classList.toggle('is-active', Boolean(isActive));
        if (action !== 'increase-font' && action !== 'decrease-font' && action !== 'reset') {
          button.setAttribute('aria-pressed', String(Boolean(isActive)));
        }
      });
    };

    const applyAccessibilityState = () => {
      fontClasses.forEach(className => document.documentElement.classList.remove(className));
      if (accessibilityState.fontLevel === 1) {
        document.documentElement.classList.add('accessibility-font-large');
      }
      if (accessibilityState.fontLevel === 2) {
        document.documentElement.classList.add('accessibility-font-xlarge');
      }

      Object.entries(accessibilityClasses).forEach(([key, className]) => {
        document.documentElement.classList.toggle(className, Boolean(accessibilityState[key]));
      });

      updateAccessibilityButtons();
    };

    const closeAccessibilityPanel = () => {
      accessibilityPanel.hidden = true;
      accessibilityToggle.setAttribute('aria-expanded', 'false');
    };

    accessibilityToggle.addEventListener('click', () => {
      const isOpening = accessibilityPanel.hidden;
      accessibilityPanel.hidden = !isOpening;
      accessibilityToggle.setAttribute('aria-expanded', String(isOpening));
    });

    accessibilityClose.addEventListener('click', closeAccessibilityPanel);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !accessibilityPanel.hidden) {
        closeAccessibilityPanel();
        accessibilityToggle.focus();
      }
    });

    accessibilityButtons.forEach(button => {
      button.addEventListener('click', () => {
        const action = button.dataset.accessibilityAction;

        if (action === 'increase-font') {
          accessibilityState.fontLevel = Math.min((accessibilityState.fontLevel || 0) + 1, 2);
        }
        if (action === 'decrease-font') {
          accessibilityState.fontLevel = Math.max((accessibilityState.fontLevel || 0) - 1, 0);
        }
        if (action === 'high-contrast') {
          accessibilityState.highContrast = !accessibilityState.highContrast;
        }
        if (action === 'underline-links') {
          accessibilityState.underlineLinks = !accessibilityState.underlineLinks;
        }
        if (action === 'readable-font') {
          accessibilityState.readableFont = !accessibilityState.readableFont;
        }
        if (action === 'pause-motion') {
          accessibilityState.pauseMotion = !accessibilityState.pauseMotion;
        }
        if (action === 'normal-cursor') {
          accessibilityState.normalCursor = !accessibilityState.normalCursor;
        }
        if (action === 'reset') {
          Object.keys(accessibilityState).forEach(key => delete accessibilityState[key]);
        }

        saveAccessibilityState();
        applyAccessibilityState();
      });
    });

    applyAccessibilityState();

    /* --- מנגנון אקורדיון לפרויקטים (Collapse) --- */
    const workHeaders = document.querySelectorAll('.work-header');
    
    workHeaders.forEach(header => {
      const currentItem = header.parentElement;
      header.setAttribute('role', 'button');
      header.setAttribute('tabindex', '0');
      header.setAttribute('aria-expanded', String(currentItem.classList.contains('active')));

      header.addEventListener('click', () => {
        const currentItem = header.parentElement;
        
        // סוגר את כל האחרים (אם רוצים שרק אחד יהיה פתוח בכל פעם)
        document.querySelectorAll('.work-item').forEach(item => {
          if (item !== currentItem) {
            item.classList.remove('active');
            const itemHeader = item.querySelector('.work-header');
            if (itemHeader) {
              itemHeader.setAttribute('aria-expanded', 'false');
            }
          }
        });
        
        // פותח/סוגר את זה שלחצנו עליו
        currentItem.classList.toggle('active');
        header.setAttribute('aria-expanded', String(currentItem.classList.contains('active')));
      });

      header.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          header.click();
        }
      });
    });

    /* --- הופעת מותגים בגלילה --- */
    const brandCards = document.querySelectorAll('.brand-card');

    const revealBrand = (card, index) => {
      setTimeout(() => {
        card.classList.add('is-visible');
      }, index * 120);
    };

    if ('IntersectionObserver' in window) {
      const brandObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const index = Array.from(brandCards).indexOf(entry.target);
            revealBrand(entry.target, index % 4);
            brandObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.28,
        rootMargin: '0px 0px -8% 0px'
      });

      brandCards.forEach(card => brandObserver.observe(card));
    } else {
      brandCards.forEach((card, index) => revealBrand(card, index));
    }

    /* --- אנימציית עכבר --- */
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');
    
    window.addEventListener('mousemove', (e) => {
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      setTimeout(() => {
        outline.style.left = e.clientX + 'px';
        outline.style.top = e.clientY + 'px';
      }, 50);
    });

    document.querySelectorAll('a, button, .work-header, .brand-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        outline.style.transform = 'translate(-50%, -50%) scale(1.5)';
        outline.style.backgroundColor = 'rgba(0, 229, 255, 0.1)';
      });
      el.addEventListener('mouseleave', () => {
        outline.style.transform = 'translate(-50%, -50%) scale(1)';
        outline.style.backgroundColor = 'transparent';
      });
    });

