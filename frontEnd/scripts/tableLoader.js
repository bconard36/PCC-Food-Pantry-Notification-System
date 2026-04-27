document.addEventListener("DOMContentLoaded", async () => {
    const tbody = document.getElementById("notifications-tbody");
    
    // HOISTED VARIABLES
    const monthNames =["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    window.allLogs =[];
    
    // Global states for calendar date range
    window.startDateObj = null;
    window.endDateObj = null;
    
    // Separate tracking objects for the "viewing" month of each calendar
    window.startContextDate = new Date(2026, 3, 1);
    window.endContextDate = new Date(2026, 3, 1);

    const fallbackData =[
        { "datetime": "2026-4-20<br>08:00 AM", "subject": "Apples<br>Arrived", "staff": "Jane<br>(Manager)", "sentTo": "150 subs" },
        { "datetime": "2026-4-15<br>02:30 PM", "subject": "Bread Drop", "staff": "John (Temp)", "sentTo": "145 subs" },
        { "datetime": "2026-4-13<br>09:00 AM", "subject": "Thanksgiving<br>Hours", "staff": "Jane<br>(Manager)", "sentTo": "160 subs" },
        { "datetime": "2026-4-6<br>09:00 AM", "subject": "Canned Goods", "staff": "Alex (Staff)", "sentTo": "155 subs" },
        { "datetime": "2026-4-5<br>10:15 AM", "subject": "Temporary<br>Closure", "staff": "Alex (Staff)", "sentTo": "160 subs" },
        { "datetime": "2026-3-31<br>02:30 PM", "subject": "Popular<br>Product", "staff": "Violet (Staff)", "sentTo": "142 subs" }
    ];

    try {
        const response = await fetch('scripts/mock-data.json');
        if (!response.ok) throw new Error('Network response was not ok');
        window.allLogs = await response.json();
    } catch (error) {
        console.warn("Could not load scripts/mock-data.json. Loading fallback data.");
        window.allLogs = fallbackData;
    }

    renderTableRows(window.allLogs);
    initDuplicateWarnings(window.allLogs);
    updateCalendars(); // Initialize Calendars
    initSearch();

    /* =========================================================
       Table Render & Parsing Logic 
    ========================================================= */
    function renderTableRows(dataArray) {
        tbody.innerHTML = ""; 
        if (dataArray.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="padding: 20px; color: #666;">No logs found for selected date range.</td></tr>`;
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

    function parseLogDate(datetimeStr) {
        const cleanStr = datetimeStr.replace('<br>', ' ');
        const [datePart, timePart, ampm] = cleanStr.split(' ');
        const [y, m, d] = datePart.split('-');
        let [hh, mm] = timePart.split(':');
        hh = parseInt(hh);
        if (ampm === 'PM' && hh !== 12) hh += 12;
        if (ampm === 'AM' && hh === 12) hh = 0;
        return new Date(y, m - 1, d, hh, mm);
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
                div.innerHTML = `<strong>${log.subject.replace('<br>', ' ')}</strong> — Sent to ${log.sentTo} on ${log.datetime.replace('<br>', ' at ')}`;
                dropdown.appendChild(div);
            });
        } else {
            dropdown.innerHTML = `<div class="duplicate-empty">No duplicate warnings in the last 7 days.</div>`;
        }
    }

    /* =========================================================
       Calendar Range Pickers Logic (Fixed to sync states)
    ========================================================= */
    function updateCalendars() {
        // Redraw BOTH calendars every time an action occurs so their states match
        renderCal('calendar-start', window.startContextDate, true);
        renderCal('calendar-end', window.endContextDate, false);
    }

    function renderCal(containerId, contextDate, isStartCalendar) {
        const container = document.getElementById(containerId);
        const head = container.querySelector('.cal-head');
        const grid = container.querySelector('.cal-grid');

        const year = contextDate.getFullYear();
        const month = contextDate.getMonth();

        head.innerHTML = `
            <span class="cal-month">${monthNames[month]} ${year}</span>
            <span class="cal-arrows">
                <span class="prev-month">◀</span> ● <span class="next-month">▶</span>
            </span>
        `;

        head.querySelector('.prev-month').onclick = () => {
            contextDate.setMonth(month - 1);
            updateCalendars();
        };
        head.querySelector('.next-month').onclick = () => {
            contextDate.setMonth(month + 1);
            updateCalendars();
        };

        grid.innerHTML = '';
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        for (let i = firstDay - 1; i >= 0; i--) {
            grid.innerHTML += `<span class="fade">${daysInPrevMonth - i}</span>`;
        }

        // Render Active Days
        for (let i = 1; i <= daysInMonth; i++) {
            const span = document.createElement('span');
            span.textContent = i;
            
            // Check state for Range Highlighting
            const cellDate = new Date(year, month, i);
            cellDate.setHours(0,0,0,0);
            
            const isStart = window.startDateObj && cellDate.getTime() === window.startDateObj.getTime();
            const isEnd = window.endDateObj && cellDate.getTime() === window.endDateObj.getTime();
            const inRange = window.startDateObj && window.endDateObj && (cellDate > window.startDateObj && cellDate < window.endDateObj);

            if (isStart || isEnd) {
                span.classList.add('active');
            } else if (inRange) {
                span.classList.add('in-range');
            }

            // Click Handler
            span.onclick = () => {
                const clickedDate = new Date(year, month, i);
                clickedDate.setHours(0,0,0,0);

                if (isStartCalendar) window.startDateObj = clickedDate;
                else window.endDateObj = clickedDate;

                // Auto-swap dates if Start > End
                if (window.startDateObj && window.endDateObj) {
                    if (window.startDateObj > window.endDateObj) {
                        const temp = window.startDateObj;
                        window.startDateObj = window.endDateObj;
                        window.endDateObj = temp;
                    }
                }
                updateCalendars(); // Syncs visual state across both calendars instantly
            };
            grid.appendChild(span);
        }

        const remaining = 42 - grid.children.length; 
        for (let i = 1; i <= remaining; i++) {
            grid.innerHTML += `<span class="fade">${i}</span>`;
        }
    }

    /* =========================================================
       Search Filter Logic 
    ========================================================= */
    function initSearch() {
        document.getElementById('search-logs-btn').addEventListener('click', () => {
            let filteredData = window.allLogs;

            if (window.startDateObj) {
                const start = new Date(window.startDateObj);
                start.setHours(0, 0, 0, 0); 
                filteredData = filteredData.filter(log => parseLogDate(log.datetime) >= start);
            }
            if (window.endDateObj) {
                const end = new Date(window.endDateObj);
                end.setHours(23, 59, 59, 999); 
                filteredData = filteredData.filter(log => parseLogDate(log.datetime) <= end);
            }
            renderTableRows(filteredData);
        });
    }
});