(() => {
    document.querySelectorAll('[data-current-year]').forEach(element => {
        element.textContent = String(new Date().getFullYear());
    });

    function initMenu() {
        const menu = document.querySelector('.site-menu');
        const trigger = document.querySelector('.menu-trigger');
        if (!trigger) return;
        const compact = matchMedia('(max-width: 64rem)');

        initStar(menu, compact);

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

    function initStar(menu, compact) {
        const current = menu.closest('nav').querySelector('[aria-current="page"]');
        const star = current?.querySelector('.menu-star');
        if (!star) return;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        let motion;
        let target = current;

        function move(link, animate = true) {
            const from = star.getBoundingClientRect();
            motion?.cancel();
            target = link;
            // Profile's star starts on the avatar, outside the collapsible menu.
            star.style.transform = 'none';
            const origin = star.getBoundingClientRect();
            const box = link.getBoundingClientRect();
            const inset = parseFloat(getComputedStyle(document.documentElement).fontSize) * .92;
            const x = link === current ? 0 : box.left + inset - origin.left - origin.width / 2;
            const y = link === current ? 0 : box.top + (box.height - origin.height) / 2 - origin.top;
            star.style.transform = 'translate(' + x + 'px,' + y + 'px)';
            if (!animate || reduced.matches || !star.animate || !from.width) return;

            // Read the previous visual position so rapid direction changes stay continuous.
            const to = star.getBoundingClientRect();
            const dx = from.left - to.left;
            const dy = from.top - to.top;
            if (Math.hypot(dx, dy) < 1) return;
            const lift = compact.matches ? 0 : -16;
            motion = star.animate([
                { transform: 'translate(' + (x + dx) + 'px,' + (y + dy) + 'px)' },
                { transform: 'translate(' + (x + dx * .46) + 'px,' + (y + dy * .46 + lift) + 'px) rotate(95deg) scale(.83)', offset: .48 },
                { transform: 'translate(' + x + 'px,' + y + 'px) rotate(180deg)' },
            ], { duration: 330, easing: 'cubic-bezier(.2,.65,.32,1)' });
        }

        function follow(event) {
            const link = event.target.closest('a');
            if (link && link !== target) move(link);
        }

        menu.addEventListener('pointerover', follow);
        menu.addEventListener('focusin', follow);
        menu.addEventListener('pointerleave', () => {
            move(menu.querySelector('a:focus-visible') || current);
        });
        menu.addEventListener('focusout', event => {
            if (!menu.contains(event.relatedTarget)) move(current);
        });
        window.addEventListener('pageshow', () => move(current, false));
        new ResizeObserver(() => {
            // Opening the mobile menu can immediately focus a link.
            move(menu.contains(target) && target.getClientRects().length ? target : current, false);
        }).observe(menu);
        reduced.addEventListener('change', () => move(target, false));
    }


    // Clean up old bookmarks without reloading or dropping a project/photo fragment.
    const pageURL = new URL(location.href);
    if (pageURL.searchParams.has('v') && /^https?:$/.test(pageURL.protocol)) {
        pageURL.searchParams.delete('v');
        history.replaceState(history.state, '', pageURL);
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
