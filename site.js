(() => {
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
