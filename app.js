(() => {
  const grid = document.getElementById('games-grid');
  const filtersEl = document.getElementById('category-filters');
  const searchEl = document.getElementById('search-input');
  const emptyEl = document.getElementById('empty-state');
  const countEl = document.getElementById('game-count');
  const dailyEl = document.getElementById('daily-chip');

  const today = new Date().toISOString().slice(0, 10);
  dailyEl.textContent = `Daily: ${today}`;

  let games = [];
  let activeCategory = 'All';

  function getBest(slug) {
    try {
      const v = Number(localStorage.getItem(`best-${slug}`));
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch (_) {
      return 0;
    }
  }

  function renderFilters() {
    const categories = ['All', ...new Set(games.map(g => g.category))];
    filtersEl.innerHTML = '';
    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-btn${cat === activeCategory ? ' active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderFilters();
        renderGames();
      });
      filtersEl.appendChild(btn);
    }
  }

  function renderGames() {
    const query = searchEl.value.trim().toLowerCase();
    const list = games.filter(g => {
      const catOk = activeCategory === 'All' || g.category === activeCategory;
      const textOk =
        !query ||
        g.title.toLowerCase().includes(query) ||
        g.description.toLowerCase().includes(query) ||
        g.category.toLowerCase().includes(query);
      return catOk && textOk;
    });

    grid.innerHTML = '';
    for (const g of list) {
      const card = document.createElement('article');
      card.className = 'card';

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'thumb-wrap';

      const img = document.createElement('img');
      img.src = g.preview;
      img.alt = `${g.title} preview`;
      img.loading = 'lazy';
      thumbWrap.appendChild(img);

      const catBadge = document.createElement('span');
      catBadge.className = 'cat-badge';
      catBadge.textContent = g.category;
      thumbWrap.appendChild(catBadge);

      const best = getBest(g.slug);
      if (best > 0) {
        const bestBadge = document.createElement('span');
        bestBadge.className = 'best-badge';
        bestBadge.textContent = `Best ${best}`;
        thumbWrap.appendChild(bestBadge);
      }

      const body = document.createElement('div');
      body.className = 'card-body';

      const h2 = document.createElement('h2');
      h2.textContent = g.title;

      const desc = document.createElement('p');
      desc.className = 'card-desc';
      desc.textContent = g.description;

      const ctrl = document.createElement('p');
      ctrl.className = 'card-controls';
      ctrl.textContent = g.controls;

      const link = document.createElement('a');
      link.className = 'play-link';
      link.href = g.path;
      link.textContent = 'Play now \u2192';

      body.append(h2, desc, ctrl, link);
      card.append(thumbWrap, body);
      grid.appendChild(card);
    }

    emptyEl.hidden = list.length > 0;
    countEl.textContent = `${games.length} ${games.length === 1 ? 'Game' : 'Games'}`;
  }

  searchEl.addEventListener('input', renderGames);

  fetch('games.json')
    .then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then(data => {
      games = Array.isArray(data) ? data : [];
      renderFilters();
      renderGames();
    })
    .catch(() => {
      emptyEl.hidden = false;
      emptyEl.textContent = 'Could not load the games catalog. Please reload the page.';
    });
})();
