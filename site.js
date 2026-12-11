(() => {
    function initMenu() {
        const menu = document.querySelector('.site-menu');
        const trigger = document.querySelector('.menu-trigger');
        if (!trigger) return;
        const compact = matchMedia('(max-width: 64rem)');

        function closeMenu() {
            trigger.setAttribute('aria-expanded', 'false');
            menu.classList.remove('open');
        }

        trigger.hidden = false;
        trigger.addEventListener('click', () => {
            if (menu.classList.contains('open')) {
                closeMenu();
            } else {
                trigger.setAttribute('aria-expanded', 'true');
                menu.classList.add('open');
            }
        });
        compact.addEventListener('change', closeMenu);
        document.addEventListener('click', event => {
            if (!trigger.contains(event.target)) closeMenu();
        });
        document.addEventListener('focusin', event => {
            if (!menu.contains(event.target) && !trigger.contains(event.target)) closeMenu();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && menu.classList.contains('open')) {
                closeMenu();
                trigger.focus();
            }
        });
    }

    initMenu();

    const shortcuts = document.querySelector('.activity-shortcuts');
    if (shortcuts) {
        const links = [...shortcuts.querySelectorAll('a')];
        const panels = links.map(link => document.getElementById(link.hash.slice(1)));

        // A bookmark can point to a nested project or an individual gallery photo.
        function choosePanel() {
            const target = document.getElementById(location.hash.slice(1));
            const active = panels.find(panel => panel.contains(target)) || panels[0];
            panels.forEach((panel, i) => {
                panel.hidden = panel !== active;
                if (panel === active) links[i].setAttribute('aria-current', 'location');
                else links[i].removeAttribute('aria-current');
            });
        }

        shortcuts.addEventListener('click', event => {
            const link = event.target.closest('a');
            if (!link || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            const top = document.querySelector('.page-intro').getBoundingClientRect().bottom + scrollY;
            const pinned = scrollY >= top - 1;
            if (link.hash !== location.hash) history.pushState(null, '', link.hash);
            choosePanel();
            if (pinned) window.scrollTo(0, top);
        });
        window.addEventListener('hashchange', choosePanel, true);
        window.addEventListener('popstate', choosePanel);
        choosePanel();
    }

    document.querySelectorAll('[data-collection]').forEach(section => {
        const tools = section.querySelector('.collection-tools');
        const count = tools.querySelector('.collection-count');
        const filters = [...tools.querySelectorAll('[data-filter]')];
        const cards = [...section.querySelectorAll('[data-category]')];

        function show(category) {
            filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
            let visible = 0;
            cards.forEach(card => {
                card.hidden = category !== 'all' && category !== card.dataset.category;
                if (!card.hidden) visible++;
            });
            if (!count) return;
            const item = count.dataset.item;
            count.textContent = 'Showing ' + visible + ' ' + item + (visible === 1 ? '' : 's');
        }

        function revealLinkedCard() {
            const target = cards.find(card => location.hash === '#' + card.id);
            if (!target || !target.hidden) return;
            show('all');
            target.scrollIntoView();
        }

        filters.forEach(button => button.addEventListener('click', () => show(button.dataset.filter)));
        window.addEventListener('hashchange', revealLinkedCard);
        show('all');
        tools.hidden = false;
    });
})();
