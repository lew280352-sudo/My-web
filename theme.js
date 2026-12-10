(() => {
    const themes = [
        { id: 'ember', name: 'Ember', palette: ['Dark orange', 'ส้มบนพื้นเข้ม'] },
        { id: 'glacier', name: 'Glacier', palette: ['Ice blue', 'ฟ้าไอซ์'] },
        { id: 'moss', name: 'Moss', palette: ['Forest green', 'เขียวป่า'] },
        { id: 'orbit', name: 'Orbit', palette: ['Light lavender', 'ม่วงลาเวนเดอร์บนพื้นสว่าง'] },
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
                    <span><span class="theme-label">ธีม</span><span class="sr-only current-theme-name"></span></span>
                </summary>
                <fieldset class="theme-options">
                    <legend class="sr-only">Choose a theme</legend>
                    ${themes.map(theme => `
                        <label class="theme-option">
                            <input type="radio" name="portfolio-theme" value="${theme.id}">
                            <span class="theme-swatch" data-preview="${theme.id}" aria-hidden="true"></span>
                            <span>${theme.name}<small>${window.portfolioText(...theme.palette)}</small></span>
                        </label>
                    `).join('')}
                </fieldset>
            </details>`;
        const picker = mount.querySelector('.theme-picker');
        const trigger = picker.querySelector('summary');
        const currentName = picker.querySelector('.current-theme-name');
        const inputs = picker.querySelectorAll('input');
        const tr = window.portfolioText;
        const explanations = picker.querySelectorAll('.theme-option small');

        function updateThemeCopy() {
            const label = tr('Theme', 'ธีม');
            trigger.querySelector('.theme-label').textContent = label;
            trigger.setAttribute('aria-label', label + ' (' + activeTheme.name + ')');
            picker.querySelector('legend').textContent = tr('Choose a theme', 'เลือกธีม');
            explanations.forEach((item, index) => { item.textContent = tr(...themes[index].palette); });
        }
        document.addEventListener('portfolio-language-change', updateThemeCopy);

        function showTheme(theme) {
            activeTheme = theme;
            root.dataset.theme = theme.id;
            currentName.textContent = ' (' + theme.name + ')';
            updateThemeCopy();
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
