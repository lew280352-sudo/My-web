(() => {
    const root = document.documentElement;
    const storageKey = 'my-web-language';
    const supported = new Set(['en', 'th']);

    function savedLanguage() {
        try {
            const value = localStorage.getItem(storageKey);
            return supported.has(value) ? value : 'th';
        } catch {
            return 'th';
        }
    }

    root.lang = savedLanguage();
    window.portfolioText = (english, thai) => root.lang === 'en' ? english : thai;

    document.addEventListener('DOMContentLoaded', () => {
        const control = document.querySelector('.language-control');
        const buttons = [...control.querySelectorAll('[data-language]')];
        const markup = [...document.querySelectorAll('[data-en]')].map(element => ({
            element,
            thai: element.textContent,
            english: element.dataset.en,
        }));
        const attributes = ['aria-label', 'alt', 'title'].flatMap(attribute =>
            [...document.querySelectorAll('[data-en-' + attribute + ']')].map(element => ({
                element,
                attribute,
                thai: element.getAttribute(attribute),
                english: element.getAttribute('data-en-' + attribute),
            }))
        );

        function applyLanguage(language) {
            root.lang = language;
            markup.forEach(({ element, thai, english }) => {
                element.textContent = window.portfolioText(english, thai);
            });
            attributes.forEach(({ element, attribute, thai, english }) => {
                element.setAttribute(attribute, window.portfolioText(english, thai));
            });
            buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
            document.dispatchEvent(new Event('portfolio-language-change'));
        }

        buttons.forEach(button => button.addEventListener('click', () => {
            const language = button.dataset.language;
            try {
                localStorage.setItem(storageKey, language);
            } catch {
                // The current page can still switch languages.
            }
            applyLanguage(language);
        }));
        window.addEventListener('storage', event => {
            if (event.key === storageKey || event.key === null) applyLanguage(savedLanguage());
        });
        window.addEventListener('pageshow', event => {
            if (event.persisted) applyLanguage(savedLanguage());
        });

        applyLanguage(root.lang);
        control.hidden = false;
    });
})();
