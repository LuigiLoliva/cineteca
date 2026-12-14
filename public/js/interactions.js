(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  const revealItems = document.querySelectorAll('.film-card, .page-header, .form-film, .film');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  document.querySelectorAll('[data-count]').forEach(counter => {
    const target = Number(counter.dataset.count);
    if (!Number.isFinite(target) || reducedMotion) {
      counter.textContent = String(target);
      return;
    }

    const duration = 900;
    const start = performance.now();
    counter.textContent = '0';
    const animateCount = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      counter.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(animateCount);
    };

    requestAnimationFrame(animateCount);
  });

  const catalogue = document.querySelector('.catalogo');
  if (catalogue) {
    const cards = Array.from(catalogue.querySelectorAll('[data-film-card]'));
    const search = document.querySelector('#titolo');
    const filters = Array.from(document.querySelectorAll('[data-genre-filter]'));
    const sort = document.querySelector('#sort-films');
    const count = document.querySelector('[data-result-count]');
    const emptyState = document.querySelector('[data-live-empty]');
    let activeGenre = 'all';

    const normalize = value => value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it');

    const updateCatalogue = () => {
      const query = normalize(search ? search.value.trim() : '');
      let visible = 0;

      cards.forEach(card => {
        const searchableText = normalize(`${card.dataset.title} ${card.dataset.director}`);
        const matchesQuery = searchableText.includes(query);
        const matchesGenre = activeGenre === 'all' || card.dataset.genre === activeGenre;
        const isVisible = matchesQuery && matchesGenre;
        card.hidden = !isVisible;
        if (isVisible) visible += 1;
      });

      if (count) count.textContent = `${visible} ${visible === 1 ? 'titolo' : 'titoli'}`;
      if (emptyState) emptyState.hidden = visible !== 0;
    };

    if (search) search.addEventListener('input', updateCatalogue);

    filters.forEach(filter => {
      filter.addEventListener('click', () => {
        activeGenre = filter.dataset.genreFilter;
        filters.forEach(item => {
          const isActive = item === filter;
          item.classList.toggle('is-active', isActive);
          item.setAttribute('aria-pressed', String(isActive));
        });
        updateCatalogue();
      });
    });

    if (sort) {
      sort.addEventListener('change', () => {
        const sorted = [...cards];
        if (sort.value === 'newest') {
          sorted.sort((a, b) => Number(b.dataset.year) - Number(a.dataset.year));
        } else if (sort.value === 'oldest') {
          sorted.sort((a, b) => Number(a.dataset.year) - Number(b.dataset.year));
        } else if (sort.value === 'title') {
          sorted.sort((a, b) => a.dataset.title.localeCompare(b.dataset.title, 'it'));
        } else {
          sorted.sort((a, b) => cards.indexOf(a) - cards.indexOf(b));
        }
        sorted.forEach(card => catalogue.append(card));
      });
    }
  }

  const heroArt = document.querySelector('.hero-art');
  if (heroArt && !reducedMotion) {
    heroArt.addEventListener('pointermove', event => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroArt.style.setProperty('--pointer-x', `${x.toFixed(3)}`);
      heroArt.style.setProperty('--pointer-y', `${y.toFixed(3)}`);
    });
    heroArt.addEventListener('pointerleave', () => {
      heroArt.style.setProperty('--pointer-x', '0');
      heroArt.style.setProperty('--pointer-y', '0');
    });
  }

  const filmForm = document.querySelector('.form-film');
  if (filmForm) {
    const requiredFields = Array.from(filmForm.querySelectorAll('[required]'));
    const progress = filmForm.querySelector('[data-progress-bar]');
    const message = filmForm.querySelector('[data-form-progress]');
    const updateProgress = () => {
      const completed = requiredFields.filter(field => field.value.trim() !== '').length;
      const percentage = requiredFields.length ? (completed / requiredFields.length) * 100 : 0;
      if (progress) progress.style.width = `${percentage}%`;
      if (message) {
        message.textContent = completed === requiredFields.length
          ? 'Pronta per i titoli di coda'
          : `${completed} di ${requiredFields.length} campi compilati`;
      }
    };

    requiredFields.forEach(field => field.addEventListener('input', updateProgress));
    updateProgress();
  }
})();
