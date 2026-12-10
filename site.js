(() => {
    const tr = window.portfolioText;
    const directoryButton = document.querySelector('.directory-trigger');
    const catalog = 'Activities.html?v=bilingual';
    const certificates = 'Certifications.html?v=bilingual';
    const page = ['Page', 'หน้าเว็บ'];
    const webApp = ['Web app', 'เว็บแอป'];
    const gallery = ['Activity photo', 'ภาพกิจกรรม'];
    const certificate = ['Certificate', 'เกียรติบัตร'];
    const entries = [
        [['Home', 'หน้าแรก'], 'index.html?v=bilingual', page, 'rover project map หุ่นยนต์'],
        [['Activities', 'กิจกรรม'], catalog, page, 'gallery projects แกลเลอรี แข่งขัน ผลงาน'],
        [['Certifications', 'เกียรติบัตร'], certificates, page, 'certificates ใบประกาศ'],
        [['Education', 'การศึกษา'], 'Education.html?v=bilingual', page, 'school โรงเรียน'],
        [['Transcript', 'ผลการเรียน'], 'Transcript.html?v=bilingual', page, 'grades records เอกสาร'],
        [['StockLens', 'StockLens'], catalog + '#StockLens', webApp, 'stocks AI news หุ้น ข่าว'],
        [['Knowledge Hub', 'Knowledge Hub'], catalog + '#KnowledgeHub', webApp, 'physics learning เรียน ฟิสิกส์ AI'],
        [['Olympic Tutor', 'Olympic Tutor'], catalog + '#OlympicTutor', webApp, 'math คณิต ASMO สอวน SAT'],
        [['TCAS Target & Ranking', 'TCAS Target & Ranking'], catalog + '#TCASTarget', webApp, 'university มหาวิทยาลัย admission'],
        [['Little Mandarin', 'ภาษาจีนจิ๋ว'], catalog + '#LittleMandarin', webApp, 'จีน พินอิน วรรณยุกต์ Mandarin Chinese คำศัพท์'],
        [['Computer Vision Lab', 'Computer Vision Lab'], catalog + '#ComputerVision', ['Project', 'โปรเจกต์'], 'OpenCV Python camera กล้อง AI'],
        [['Robot soccer', 'หุ่นยนต์ฟุตบอล'], catalog + '#RobotSoccer', gallery, 'robotics หุ่นยนต์ ฟุตบอล'],
        [['A-Math', 'A-Math'], catalog + '#AMath', gallery, 'เอแม็ท คณิตศาสตร์ amath'],
        [['SCI CAMP SHOOTER', 'SCI CAMP SHOOTER'], catalog + '#Games', ['Windows game', 'เกม Windows'], 'Unity game scicamp'],
        [['A-Math team champions', 'ชนะเลิศ A-Math ประเภททีม'], certificates + '#CertificateAMath', certificate, 'amath award คำมอกหลวง'],
        [['Samsung Solve for Tomorrow', 'Samsung Solve for Tomorrow'], certificates + '#CertificateSamsung', certificate, 'workshop เวิร์กช็อป samsung'],
    ];

    if (directoryButton) {
        const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
        directoryButton.querySelector('kbd').textContent = shortcut;
        directoryButton.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');

        const dialog = document.createElement('dialog');
        dialog.className = 'directory-dialog';
        dialog.setAttribute('aria-labelledby', 'directory-title');
        dialog.innerHTML = `
            <div class="directory-panel">
                <div class="directory-heading">
                    <h2 id="directory-title">ค้นหาในพอร์ต</h2>
                    <form method="dialog"><button type="submit" class="directory-close">ปิด</button></form>
                </div>
                <label for="directory-query" class="sr-only">ค้นหาชื่อผลงานหรือหน้าเว็บ</label>
                <div class="directory-field">
                    <span class="search-icon" aria-hidden="true"></span>
                    <input id="directory-query" type="search" placeholder="เช่น StockLens, หุ่นยนต์ หรือเกียรติบัตร" autocomplete="off">
                </div>
                <p class="directory-status" role="status"></p>
                <ul class="directory-results"></ul>
            </div>`;
        document.body.appendChild(dialog);
        const input = dialog.querySelector('input');
        const status = dialog.querySelector('.directory-status');
        const results = dialog.querySelector('.directory-results');
        const plain = text => text.normalize('NFKC').toLowerCase();

        function renderResults() {
            const terms = plain(input.value).trim().split(/\s+/).filter(Boolean);
            const hits = entries.filter(([title, , category, keywords]) => {
                const haystack = plain([...title, ...category, keywords].join(' '));
                return terms.every(term => haystack.includes(term));
            });
            const total = hits.length;
            status.textContent = total
                ? tr(total + (total === 1 ? ' result' : ' results'), 'พบ ' + total + ' รายการ')
                : tr('No results. Try another search.', 'ไม่พบรายการ ลองค้นด้วยคำอื่น');
            results.replaceChildren(...hits.map(([title, url, category]) => {
                const row = document.createElement('li');
                const link = document.createElement('a');
                const group = document.createElement('span');
                const label = document.createElement('strong');
                label.textContent = tr(...title);
                group.textContent = tr(...category);
                link.href = url;
                link.append(label, group);
                row.append(link);
                return row;
            }));
        }

        function updateDirectoryCopy() {
            dialog.querySelector('h2').textContent = tr('Search the portfolio', 'ค้นหาในพอร์ต');
            dialog.querySelector('.directory-close').textContent = tr('Close', 'ปิด');
            dialog.querySelector('label').textContent = tr('Search for a project or page', 'ค้นหาชื่อผลงานหรือหน้าเว็บ');
            input.placeholder = tr('Try StockLens, robotics, or certificates', 'ลองค้น StockLens หุ่นยนต์ หรือเกียรติบัตร');
            if (dialog.open) renderResults();
        }
        document.addEventListener('portfolio-language-change', updateDirectoryCopy);
        updateDirectoryCopy();

        function openDirectory() {
            if (document.querySelector('dialog[open]') && !dialog.open) return;
            if (!dialog.open) {
                input.value = '';
                renderResults();
                dialog.showModal();
            }
            input.focus();
        }

        directoryButton.addEventListener('click', openDirectory);
        directoryButton.hidden = false;
        input.addEventListener('input', renderResults);
        dialog.addEventListener('keydown', event => {
            if (event.isComposing || event.defaultPrevented) return;
            const links = [...results.querySelectorAll('a')];
            if (!links.length) return;
            if (event.key === 'Enter' && event.target === input) {
                event.preventDefault();
                links[0].click();
                return;
            }
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            const focused = links.indexOf(document.activeElement);
            if (document.activeElement !== input && focused === -1) return;
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            const next = focused === -1 && step === -1 ? links.at(-1) : links[focused + step];
            (next || input).focus();
        });
        dialog.addEventListener('click', event => {
            if (event.target === dialog || event.target.closest('.directory-results a')) dialog.close();
        });
        document.addEventListener('keydown', event => {
            if (event.isComposing || event.defaultPrevented) return;
            if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'k') return;
            if (document.querySelector('dialog[open]') && !dialog.open) return;
            event.preventDefault();
            openDirectory();
        });
    }

    document.querySelectorAll('[data-collection]').forEach(section => {
        const tools = section.querySelector('.collection-tools');
        const count = tools.querySelector('.collection-count');
        const filters = [...tools.querySelectorAll('[data-filter]')];
        const cards = [...section.querySelectorAll('[data-category]')];

        let selectedCategory = 'all';
        function show(category) {
            selectedCategory = category;
            filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
            let visible = 0;
            cards.forEach(card => {
                card.hidden = category !== 'all' && category !== card.dataset.category;
                if (!card.hidden) visible++;
            });
            const certificateCollection = section.id === 'Certifications';
            const item = certificateCollection ? 'certificate' : 'project';
            const english = 'Showing ' + visible + ' ' + item + (visible === 1 ? '' : 's');
            count.textContent = tr(english, 'แสดง ' + visible + ' ' + count.dataset.noun);
        }

        function revealLinkedCard() {
            const target = cards.find(card => location.hash === '#' + card.id);
            if (!target || !target.hidden) return;
            show('all');
            target.scrollIntoView();
        }

        filters.forEach(button => button.addEventListener('click', () => show(button.dataset.filter)));
        window.addEventListener('hashchange', revealLinkedCard);
        document.addEventListener('portfolio-language-change', () => show(selectedCategory));
        show(selectedCategory);
        tools.hidden = false;
    });
})();
