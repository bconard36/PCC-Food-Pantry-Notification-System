document.addEventListener("DOMContentLoaded", async () => {
    const tbody = document.getElementById("notifications-tbody");
    
    // State Object to prevent global window pollution & scope errors
    const State = {
        startDate: null,
        endDate: null,
        startContext: new Date(2026, 3, 1),
        endContext: new Date(2026, 3, 1),
        logs:[],
        sortBy: 'datetime',
        sortDir: 'desc',
        staffFilter: 'all'
    };

    // UI References
    const filterIcon = document.getElementById('filter-icon');
    const filterDropdown = document.getElementById('filter-dropdown');
    const sortDirIcon = document.getElementById('sort-dir-icon');
    const staffSelectText = document.getElementById('staff-selected-text');
    const staffListDropdown = document.getElementById('staff-list');
    const searchBtn = document.getElementById('search-logs-btn');

    // Fallback Mock Data
    const fallbackData =[
        { "datetime": "2026-4-20<br>08:00 AM", "subject": "Apples<br>Arrived", "staff": "Jane<br>(Manager)", "sentTo": "150 subs" },
        { "datetime": "2026-4-15<br>02:30 PM", "subject": "Bread Drop", "staff": "John (Temp)", "sentTo": "145 subs" },
        { "datetime": "2026-4-13<br>09:00 AM", "subject": "Thanksgiving<br>Hours", "staff": "Jane<br>(Manager)", "sentTo": "160 subs" },
        { "datetime": "2026-4-6<br>09:00 AM", "subject": "Canned Goods", "staff": "Alex (Staff)", "sentTo": "155 subs" },
        { "datetime": "2026-4-5<br>10:15 AM", "subject": "Temporary<br>Closure", "staff": "Alex (Staff)", "sentTo": "160 subs" },
        { "datetime": "2026-3-31<br>02:30 PM", "subject": "Popular<br>Product", "staff": "Violet (Staff)", "sentTo": "142 subs" }
    ];

    try {
        const response = await fetch('scripts/data/mock-notification.json');
        if (!response.ok) throw new Error('Network response was not ok');
        State.logs = await response.json();
    } catch (error) {
        console.warn("Could not load scripts/data/mock-notification.json. Loading fallback data.");
        State.logs = fallbackData;
    }

    // Initialize Components
    initDuplicateWarnings(State.logs);
    initFilterMenu();
    updateCalendars(); 
    executeSearch(); // Initial render


    /* =========================================================
       Date Parsing Utility
    ========================================================= */
    function parseLogDate(datetimeStr) {
        const cleanStr = datetimeStr.replace(/<br\s*\/?>/gi, ' ');
        const[datePart, timePart, ampm] = cleanStr.split(' ');
        const [y, m, d] = datePart.split('-');
        let [hh, mm] = timePart.split(':');
        
        hh = parseInt(hh, 10);
        if (ampm === 'PM' && hh !== 12) hh += 12;
        if (ampm === 'AM' && hh === 12) hh = 0;
        
        return new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10), hh, parseInt(mm, 10));
    }

    function formatDateText(dateObj) {
        if (!dateObj || isNaN(dateObj.getTime())) return "None selected";
        const months =["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${months[dateObj.getMonth()]} ${dateObj.getDate()}, ${dateObj.getFullYear()}`;
    }

    /* =========================================================
       Filter & Sort Logic Configuration
    ========================================================= */
    function initFilterMenu() {
        // 1. Populate Staff Dropdown Options
        const uniqueStaff =[...new Set(State.logs.map(log => log.staff.replace(/<br\s*\/?>/gi, ' ')))];
        
        uniqueStaff.forEach(staff => {
            const div = document.createElement('div');
            div.className = 'select-item staff-option';
            div.dataset.value = staff;
            div.innerText = staff;
            staffListDropdown.appendChild(div);
        });

        // 2. Open/Close Overall Filter Dropdown
        filterIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            filterDropdown.classList.toggle('select-hide');
            staffListDropdown.classList.add('select-hide'); 
        });

        document.addEventListener("click", function (e) {
            if (!e.target.closest('#filter-menu-container')) {
                filterDropdown.classList.add('select-hide');
                staffListDropdown.classList.add('select-hide');
            }
        });

        // 3. Sort Options Selection (Event Delegation)
        filterDropdown.addEventListener('click', (e) => {
            const opt = e.target.closest('.sort-option');
            if (!opt) return;
            e.stopPropagation();
            
            document.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            State.sortBy = opt.dataset.sort;
        });

        // 4. Nested Staff Filter Selection (Event Delegation)
        staffSelectText.addEventListener('click', (e) => {
            e.stopPropagation();
            staffListDropdown.classList.toggle('select-hide');
        });

        staffListDropdown.addEventListener('click', (e) => {
            const opt = e.target.closest('.staff-option');
            if (!opt) return;
            e.stopPropagation();
            
            State.staffFilter = opt.dataset.value;
            staffSelectText.innerText = opt.innerText;
            staffListDropdown.classList.add('select-hide');
        });

        // 5. Ascending / Descending Toggle
        sortDirIcon.addEventListener('click', () => {
            sortDirIcon.classList.toggle('asc');
            State.sortDir = sortDirIcon.classList.contains('asc') ? 'asc' : 'desc';
        });

        // 6. Connect Search Button
        searchBtn.addEventListener('click', () => {
            filterDropdown.classList.add('select-hide');
            executeSearch();
        });
    }

    /* =========================================================
       Execute Filtering, Sorting, and Rendering
    ========================================================= */
    function executeSearch() {
        let filtered =[...State.logs];

        // 1. Date Range Boundaries
        if (State.startDate) {
            const start = new Date(State.startDate);
            start.setHours(0, 0, 0, 0); 
            filtered = filtered.filter(log => parseLogDate(log.datetime) >= start);
        }
        if (State.endDate) {
            const end = new Date(State.endDate);
            end.setHours(23, 59, 59, 999); 
            filtered = filtered.filter(log => parseLogDate(log.datetime) <= end);
        }

        // 2. Staff Filter Match
        if (State.staffFilter !== 'all') {
            filtered = filtered.filter(log => log.staff.replace(/<br\s*\/?>/gi, ' ') === State.staffFilter);
        }

        // 3. Sorting Execution
        filtered.sort((a, b) => {
            let valA, valB;
            if (State.sortBy === 'datetime') {
                valA = parseLogDate(a.datetime).getTime();
                valB = parseLogDate(b.datetime).getTime();
            } else if (State.sortBy === 'sentTo') {
                valA = parseInt(a.sentTo, 10);
                valB = parseInt(b.sentTo, 10);
            } else if (State.sortBy === 'staff') {
                valA = a.staff.replace(/<br\s*\/?>/gi, ' ').toLowerCase();
                valB = b.staff.replace(/<br\s*\/?>/gi, ' ').toLowerCase();
            }

            if (valA < valB) return State.sortDir === 'asc' ? -1 : 1;
            if (valA > valB) return State.sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        renderTableRows(filtered);
    }

    function renderTableRows(dataArray) {
        tbody.innerHTML = ""; 
        if (dataArray.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="padding: 20px; color: #666;">No logs found matching selected filters.</td></tr>`;
            return;
        }
        dataArray.forEach(row => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${row.datetime}</td><td>${row.subject}</td>
                <td>${row.staff}</td><td>${row.sentTo}</td>
                <td><button class="btn-view-edit">View /<br>Edit</button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    /* =========================================================
       Calendar Range Pickers Logic (With Text Display)
    ========================================================= */
    function updateCalendars() {
        renderCal('calendar-start', State.startContext, true);
        renderCal('calendar-end', State.endContext, false);

        document.getElementById('start-date-text').innerText = formatDateText(State.startDate);
        document.getElementById('end-date-text').innerText = formatDateText(State.endDate);
    }

    function renderCal(containerId, contextDate, isStartCalendar) {
        const container = document.getElementById(containerId);
        const head = container.querySelector('.cal-head');
        const grid = container.querySelector('.cal-grid');

        const year = contextDate.getFullYear();
        const month = contextDate.getMonth();
        const months =["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        head.innerHTML = `
            <span class="cal-month">${months[month]} ${year}</span>
            <span class="cal-arrows">
                <span class="prev-month">◀</span> ● <span class="next-month">▶</span>
            </span>
        `;

        head.querySelector('.prev-month').addEventListener('click', () => { contextDate.setMonth(month - 1); updateCalendars(); });
        head.querySelector('.next-month').addEventListener('click', () => { contextDate.setMonth(month + 1); updateCalendars(); });

        grid.innerHTML = '';
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        for (let i = firstDay - 1; i >= 0; i--) { 
            grid.innerHTML += `<span class="fade">${daysInPrevMonth - i}</span>`; 
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const span = document.createElement('span');
            span.textContent = i;
            
            const cellDate = new Date(year, month, i);
            cellDate.setHours(0,0,0,0);
            
            const isStart = State.startDate && cellDate.getTime() === State.startDate.getTime();
            const isEnd = State.endDate && cellDate.getTime() === State.endDate.getTime();
            const inRange = State.startDate && State.endDate && (cellDate > State.startDate && cellDate < State.endDate);

            if (isStart || isEnd) span.classList.add('active');
            else if (inRange) span.classList.add('in-range');

            span.addEventListener('click', () => {
                const clickedDate = new Date(year, month, i);
                clickedDate.setHours(0,0,0,0);

                if (isStartCalendar) State.startDate = clickedDate;
                else State.endDate = clickedDate;

                // Auto-Swap Dates if selected backwards
                if (State.startDate && State.endDate) {
                    if (State.startDate.getTime() > State.endDate.getTime()) {
                        const temp = State.startDate;
                        State.startDate = State.endDate;
                        State.endDate = temp;
                    }
                }
                updateCalendars(); 
            });
            grid.appendChild(span);
        }

        const remaining = 42 - grid.children.length; 
        for (let i = 1; i <= remaining; i++) { 
            grid.innerHTML += `<span class="fade">${i}</span>`; 
        }
    }

    /* =========================================================
       Duplicate Warnings Accordion 
    ========================================================= */
    function initDuplicateWarnings(data) {
        const btn = document.getElementById('duplicate-warning-btn');
        const dropdown = document.getElementById('duplicate-dropdown');
        const arrow = document.getElementById('duplicate-arrow');

        btn.addEventListener('click', () => {
            dropdown.classList.toggle('open');
            arrow.textContent = dropdown.classList.contains('open') ? '▲' : '▼';
        });

        const today = new Date(2026, 3, 27); 
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 7);

        const recentLogs = data.filter(log => {
            const logDate = parseLogDate(log.datetime);
            return logDate >= oneWeekAgo && logDate <= today;
        });

        dropdown.innerHTML = '';
        if (recentLogs.length > 0) {
            recentLogs.forEach(log => {
                const div = document.createElement('div');
                div.className = 'duplicate-item';
                div.innerHTML = `<strong>${log.subject.replace(/<br\s*\/?>/gi, ' ')}</strong> — Sent to ${log.sentTo} on ${log.datetime.replace(/<br\s*\/?>/gi, ' at ')}`;
                dropdown.appendChild(div);
            });
        } else {
            dropdown.innerHTML = `<div class="duplicate-empty">No duplicate warnings in the last 7 days.</div>`;
        }
    }
});