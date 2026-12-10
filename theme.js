(() => {
    const themes = [
        { id: 'ember', name: 'Ember', palette: 'Dark orange' },
        { id: 'glacier', name: 'Glacier', palette: 'Ice blue' },
        { id: 'moss', name: 'Moss', palette: 'Forest green' },
        { id: 'orbit', name: 'Orbit', palette: 'Light lavender' },
    ];
    const preferenceKey = 'my-web-theme';
    const root = document.documentElement;
    const themeFrom = id => themes.find(theme => theme.id === id) ?? themes[0];

    function readPreference() {
        try {
            return localStorage.getItem(preferenceKey);
        } catch {
            return null;
        }
    }

    let activeTheme = themeFrom(readPreference());
    root.dataset.theme = activeTheme.id;

    document.addEventListener('DOMContentLoaded', () => {
        const mount = document.getElementById('theme-control');
        if (!mount) return;

        mount.innerHTML = `
            <details class="theme-picker">
                <summary class="theme-trigger">
                    <span class="theme-swatch current-theme-swatch" aria-hidden="true"></span>
                    <span>Theme<span class="sr-only current-theme-name"></span></span>
                </summary>
                <fieldset class="theme-options">
                    <legend class="sr-only">Choose a theme</legend>
                    ${themes.map(theme => `
                        <label class="theme-option">
                            <input type="radio" name="portfolio-theme" value="${theme.id}">
                            <span class="theme-swatch" data-preview="${theme.id}" aria-hidden="true"></span>
                            <span>${theme.name}<small>${theme.palette}</small></span>
                        </label>
                    `).join('')}
                </fieldset>
            </details>`;
        const picker = mount.querySelector('.theme-picker');
        const trigger = picker.querySelector('summary');
        const currentName = picker.querySelector('.current-theme-name');
        const inputs = picker.querySelectorAll('input');

        function showTheme(theme) {
            activeTheme = theme;
            root.dataset.theme = theme.id;
            currentName.textContent = ' (' + theme.name + ')';
            inputs.forEach(input => { input.checked = input.value === theme.id; });
        }

        showTheme(activeTheme);

        picker.addEventListener('change', event => {
            showTheme(themeFrom(event.target.value));
            try {
                localStorage.setItem(preferenceKey, activeTheme.id);
            } catch {
                // The selected theme still applies for the current page.
            }
        });

        picker.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || !picker.open) return;
            event.stopPropagation();
            picker.open = false;
            trigger.focus();
        });

        document.addEventListener('click', event => {
            if (picker.open && !picker.contains(event.target)) picker.open = false;
        });

        window.addEventListener('storage', event => {
            if (event.key === preferenceKey || event.key === null) showTheme(themeFrom(readPreference()));
        });

        window.addEventListener('pageshow', event => {
            if (event.persisted) showTheme(themeFrom(readPreference()));
        });
    });
})();
