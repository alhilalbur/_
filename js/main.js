
    // Use the calendar year in Oman; no network request required.
    function updateCopyrightYear() {
      document.getElementById('copyrightYear').textContent = new Intl.DateTimeFormat('en-GB', {year:'numeric', timeZone:'Asia/Muscat'}).format(new Date());
    }
    updateCopyrightYear();
    window.addEventListener('pageshow', updateCopyrightYear);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) updateCopyrightYear(); });
    

    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');

    menuToggle.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', String(mainNav.classList.toggle('active')));
    });

    document.querySelectorAll('#mainNav a, #mainNav button').forEach(item => {
      item.addEventListener('click', () => {
        mainNav.classList.remove('active'); menuToggle.setAttribute('aria-expanded','false');
      });
    });

    function handleLogoFallback(img) {
      const base = img.getAttribute('data-base');
      const attempt = parseInt(img.getAttribute('data-attempt') || '0', 10);
      const exts = ['.jpg', '.jpeg'];

      if (attempt < exts.length) {
        img.setAttribute('data-attempt', attempt + 1);
        img.src = base + exts[attempt];
      } else {
        img.style.display = 'none';
        if (img.nextElementSibling) {
          img.nextElementSibling.style.display = 'block';
        }
      }
    }

    function openAcademyModal() {
      document.getElementById('academyModal').classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeAcademyModal(e, force = false) {
      if (force || e.target.id === 'academyModal') {
        document.getElementById('academyModal').classList.remove('open');
        document.body.style.overflow = '';
      }
    }

    function resolveImage(baseName) { const m=baseName.match(/^(sport|media|culture|events)([1-4])$/); return Promise.resolve(m && Number(m[2]) <= (m[1]==='media'?3:4) ? `images/${m[1]}/${baseName}.webp` : null); }
    async function initCard(card) {
      const prefix = card.getAttribute('data-prefix');
      const max = parseInt(card.getAttribute('data-max') || '5', 10);
      const title = card.getAttribute('data-title');

      const track = card.querySelector('.slides-track');
      const dotsWrap = card.querySelector('.slider-dots');
      const counter = card.querySelector('.slide-counter');
      const prevBtn = card.querySelector('.slider-arrow.prev');
      const nextBtn = card.querySelector('.slider-arrow.next');
      const emptyState = card.querySelector('.slider-empty-state');
      const viewport = card.querySelector('.slider-viewport');

      const checks = [];
      for (let i = 1; i <= max; i++) {
        checks.push(resolveImage(prefix + i));
      }

      const foundUrls = (await Promise.all(checks)).filter(Boolean);
      if (foundUrls.length === 0) { viewport.hidden = true; viewport.style.display = 'none'; return; }

      emptyState.style.display = 'none';
      let current = 0;
      let timer = null;

      foundUrls.forEach((url, index) => {
        const slide = document.createElement('div');
        slide.className = 'slide-item' + (index === 0 ? ' active' : '');
        const img = document.createElement('img');
        img.decoding = 'async'; img.loading = index === 0 ? 'eager' : 'lazy';
        img.src = url;
        img.alt = title + ' - ' + (index + 1);
        const backdrop = document.createElement('img'); backdrop.className = 'slide-backdrop'; backdrop.alt = ''; backdrop.setAttribute('aria-hidden', 'true'); backdrop.loading = img.loading; backdrop.src = url; slide.appendChild(backdrop); img.classList.add('slide-foreground'); slide.appendChild(img);
        slide.addEventListener('click', () => openLightboxUrl(url, title));
        track.appendChild(slide);

        const dot = document.createElement('button');
        dot.className = 'slider-dot' + (index === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'صورة ' + (index + 1));
        dot.addEventListener('click', e => {
          e.stopPropagation();
          goTo(index);
          restartTimer();
        });
        dotsWrap.appendChild(dot);
      });

      const slides = track.querySelectorAll('.slide-item');
      const dots = dotsWrap.querySelectorAll('.slider-dot');

      function updateCounter() {
        counter.textContent = (current + 1) + ' / ' + slides.length;
      }

      function goTo(index) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (index + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
        updateCounter();
      }

      if (slides.length > 1) {
        counter.style.display = 'block';
        prevBtn.style.display = 'flex';
        nextBtn.style.display = 'flex';
        dotsWrap.style.display = 'flex';
        updateCounter();

        prevBtn.addEventListener('click', e => {
          e.stopPropagation();
          goTo(current - 1);
          restartTimer();
        });

        nextBtn.addEventListener('click', e => {
          e.stopPropagation();
          goTo(current + 1);
          restartTimer();
        });

        let touchStartX = 0;
        viewport.addEventListener('touchstart', e => {
          touchStartX = e.changedTouches[0].screenX;
          clearInterval(timer);
        }, { passive: true });

        viewport.addEventListener('touchend', e => {
          const diff = e.changedTouches[0].screenX - touchStartX;
          if (Math.abs(diff) > 40) {
            diff > 0 ? goTo(current - 1) : goTo(current + 1);
          }
          restartTimer();
        }, { passive: true });

        viewport.addEventListener('mouseenter', () => clearInterval(timer));
        viewport.addEventListener('mouseleave', restartTimer);

        function restartTimer() {
          clearInterval(timer);
          if (!document.hidden && visible && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => goTo(current + 1), 5000);
        }

        let visible = true;
        if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; restartTimer(); }).observe(card);
        document.addEventListener('visibilitychange', restartTimer);
        restartTimer();
      }
    }
    const cards = document.querySelectorAll('.committee-slider-card');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { observer.unobserve(entry.target); initCard(entry.target); } }), {rootMargin:'160px'});
      cards.forEach(card => observer.observe(card));
    } else cards.forEach(initCard);
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && !document.getElementById('libraryModal').open) { closeAcademyModal(e,true); closeLightbox(e,true); } });
    function openLightboxUrl(url, title) {
      document.getElementById('lightboxImg').src = url;
      document.getElementById('lightboxTitle').textContent = title;
      document.getElementById('lightbox').classList.add('open');
    }

    function closeLightbox(e, force = false) {
      if (force || e.target.id === 'lightbox') {
        document.getElementById('lightbox').classList.remove('open');
      }
    }
  
    // Bind events without inline JavaScript.
    { const el = document.querySelector('[data-event-id="0"]'); const handler = function(event) { this.style.display='none'; this.nextElementSibling.style.display='block';; }; el.addEventListener("error", handler); if (el.complete && !el.naturalWidth) handler.call(el); }
    { const el = document.querySelector('[data-event-id="1"]'); const handler = function(event) { openAcademyModal(); }; el.addEventListener("click", handler); }
    { const el = document.querySelector('[data-event-id="2"]'); const handler = function(event) { this.style.display='none';; }; el.addEventListener("error", handler); if (el.complete && !el.naturalWidth) handler.call(el); }
    { const el = document.querySelector('[data-event-id="3"]'); const handler = function(event) { openAcademyModal(); }; el.addEventListener("click", handler); }
    { const el = document.querySelector('[data-event-id="4"]'); const handler = function(event) { handleLogoFallback(this); }; el.addEventListener("error", handler); if (el.complete && !el.naturalWidth) handler.call(el); }
    { const el = document.querySelector('[data-event-id="5"]'); const handler = function(event) { handleLogoFallback(this); }; el.addEventListener("error", handler); if (el.complete && !el.naturalWidth) handler.call(el); }
    { const el = document.querySelector('[data-event-id="6"]'); const handler = function(event) { document.getElementById('libraryModal').showModal(); }; el.addEventListener("click", handler); }
    { const el = document.querySelector('[data-event-id="7"]'); const handler = function(event) { closeAcademyModal(event); }; el.addEventListener("click", handler); }
    { const el = document.querySelector('[data-event-id="8"]'); const handler = function(event) { handleLogoFallback(this); }; el.addEventListener("error", handler); if (el.complete && !el.naturalWidth) handler.call(el); }
    { const el = document.querySelector('[data-event-id="9"]'); const handler = function(event) { closeAcademyModal(event, true); }; el.addEventListener("click", handler); }
    { const el = document.querySelector('[data-event-id="10"]'); const handler = function(event) { closeLightbox(event); }; el.addEventListener("click", handler); }
    { const el = document.querySelector('[data-event-id="11"]'); const handler = function(event) { closeLightbox(event, true); }; el.addEventListener("click", handler); }
  
// Open on the standard click event, including keyboard activation.
// On touch devices, avoid backdrop click retargeting closing a newly opened dialog.
document.querySelectorAll('[data-committee-dialog]').forEach(button => {
  const dialog = document.getElementById(button.dataset.committeeDialog);
  if (!dialog) return;
  button.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    if (!dialog.open) { dialog.showModal(); dialog.scrollTop = 0; }
  });
  dialog.addEventListener('close', () => button.focus({preventScroll:true}));
  let backdropDown = false;
  function outside(event) {
    const r = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom);
  }
  dialog.addEventListener('pointerdown', event => { backdropDown = outside(event); });
  dialog.addEventListener('pointercancel', () => { backdropDown = false; });
  dialog.addEventListener('click', event => {
    if (backdropDown && outside(event)) dialog.close();
    backdropDown = false;
  });
});
document.querySelectorAll('dialog .modal-close-btn').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
document.querySelectorAll('[data-award]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-award]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('[data-award-panel]').forEach(x=>x.hidden=x.dataset.awardPanel!==b.dataset.award);}));
const langButton=document.getElementById('languageToggle');
const translated=[...document.querySelectorAll('[data-en]')].map(el=>({el,nodes:[...el.childNodes]}));
const attrTranslations=[];for(const el of document.querySelectorAll('*'))for(const a of ['alt','aria-label','title','data-title'])if(el.hasAttribute('data-en-'+a))attrTranslations.push({el,a,ar:el.getAttribute(a),en:el.getAttribute('data-en-'+a)});
function setLanguage(lang){document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';for(const {el,nodes} of translated){if(lang==='en')el.textContent=el.dataset.en;else el.replaceChildren(...nodes);}for(const {el,a,ar,en} of attrTranslations)el.setAttribute(a,lang==='en'?en:ar);langButton.querySelector('span').textContent=lang==='en'?'AR':'EN';try{localStorage.setItem('alhilal-language',lang)}catch(e){} }
langButton.addEventListener('click',()=>setLanguage(document.documentElement.lang==='en'?'ar':'en'));try{setLanguage(localStorage.getItem('alhilal-language')==='en'?'en':'ar')}catch(e){setLanguage('ar')}
