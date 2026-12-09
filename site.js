(() => {
    const directoryButton = document.querySelector('.directory-trigger');
    const catalog = 'Activities.html?v=showcase';
    const certificates = 'Certifications.html?v=showcase';
    const entries = [
        ['Home', 'index.html?v=showcase', 'หน้าแรก', 'rover project map หุ่นยนต์'],
        ['Activities', catalog, 'กิจกรรมและผลงาน', 'แกลเลอรี แข่งขัน'],
        ['Certifications', certificates, 'เกียรติบัตร', 'certificates ใบประกาศ'],
        ['Education', 'Education.html?v=showcase', 'การศึกษา', 'โรงเรียน'],
        ['Transcript', 'Transcript.html?v=showcase', 'ผลการเรียน', 'เอกสาร'],
        ['StockLens', catalog + '#StockLens', 'Web app', 'หุ้น AI ข่าว'],
        ['Knowledge Hub', catalog + '#KnowledgeHub', 'Web app', 'เรียน ฟิสิกส์ AI'],
        ['Olympic Tutor', catalog + '#OlympicTutor', 'Web app', 'คณิต ASMO สอวน SAT'],
        ['TCAS Target & Ranking', catalog + '#TCASTarget', 'Web app', 'มหาวิทยาลัย admission'],
        ['ภาษาจีนจิ๋ว', catalog + '#LittleMandarin', 'Web app', 'จีน พินอิน วรรณยุกต์ Mandarin Chinese คำศัพท์'],
        ['Computer Vision Lab', catalog + '#ComputerVision', 'Project', 'OpenCV Python กล้อง AI'],
        ['Robot soccer', catalog + '#RobotSoccer', 'ภาพกิจกรรม', 'หุ่นยนต์ ฟุตบอล robotics'],
        ['A-Math', catalog + '#AMath', 'ภาพกิจกรรม', 'เอแม็ท คณิตศาสตร์ amath'],
        ['SCI CAMP SHOOTER', catalog + '#Games', 'เกม Windows', 'Unity game scicamp'],
        ['ชนะเลิศ A-Math ประเภททีม', certificates + '#CertificateAMath', 'เกียรติบัตร', 'amath certificate คำมอกหลวง'],
        ['Samsung Solve for Tomorrow', certificates + '#CertificateSamsung', 'เกียรติบัตร', 'เวิร์กช็อป samsung'],
    ];

    if (directoryButton) {
        const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
        directoryButton.querySelector('kbd').textContent = shortcut;
        directoryButton.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');

        const dialog = document.createElement('dialog');
        dialog.className = 'directory-dialog';
        dialog.lang = 'th';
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
                const haystack = plain([title, category, keywords].join(' '));
                return terms.every(term => haystack.includes(term));
            });
            status.textContent = hits.length ? 'พบ ' + hits.length + ' รายการ' : 'ไม่พบรายการ ลองค้นด้วยคำอื่น';
            results.replaceChildren(...hits.map(([title, url, category]) => {
                const row = document.createElement('li');
                const link = document.createElement('a');
                const group = document.createElement('span');
                const label = document.createElement('strong');
                label.textContent = title;
                group.textContent = category;
                link.href = url;
                link.append(label, group);
                row.append(link);
                return row;
            }));
        }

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

        function show(category) {
            filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
            let visible = 0;
            cards.forEach(card => {
                card.hidden = category !== 'all' && category !== card.dataset.category;
                if (!card.hidden) visible++;
            });
            count.textContent = 'แสดง ' + visible + ' ' + count.dataset.noun;
        }

        function revealLinkedCard() {
            const target = cards.find(card => location.hash === '#' + card.id);
            if (!target || !target.hidden) return;
            show('all');
            target.scrollIntoView();
        }

        filters.forEach(button => button.addEventListener('click', () => show(button.dataset.filter)));
        window.addEventListener('hashchange', revealLinkedCard);
        tools.hidden = false;
    });
})();
