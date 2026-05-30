<<<<<<< HEAD
document.addEventListener("DOMContentLoaded", async () => {
    const tbody = document.getElementById("notifications-tbody");
    
    const State = {
        startDate: null,
        endDate: null,
        startContext: new Date(2026, 3, 1),
        endContext: new Date(2026, 3, 1),
        logs: [],
        filteredLogs:[],
        sortBy: 'datetime',
        sortDir: 'desc',
        staffFilter: 'all',
        currentPage: 1,
        itemsPerPage: 6,
        dismissedSeriousWarnings:[]
    };

    const filterIcon = document.getElementById('filter-icon');
    const filterDropdown = document.getElementById('filter-dropdown');
    const sortDirBtn = document.getElementById('sort-dir-btn');
    const sortDirIcon = document.getElementById('sort-dir-icon');
    const staffSelectText = document.getElementById('staff-selected-text');
    const staffListDropdown = document.getElementById('staff-list');
    const searchBtn = document.getElementById('search-logs-btn');
    const clearBtn = document.getElementById('clear-filters-btn');
    const pagePrev = document.getElementById('page-prev');
    const pageNext = document.getElementById('page-next');
    const pageNum = document.getElementById('page-num');
    
    try {
        const response = await fetch('/api/notifications');
        if (!response.ok) throw new Error('API unavailable');
        State.logs = await response.json();
    } catch (error) {
        console.warn("Could not connect to API. Falling back to mock data.", error);
        try {
            const fallbackResponse = await fetch('/scripts/data/mock-notification.json');
            State.logs = await fallbackResponse.json();
        } catch(fallbackError) {
            State.logs =[];
        }
    }
    
    initDuplicateWarnings(State.logs);
    initFilterMenu();
    updateCalendars(); 
    executeSearch();

    function parseLogDate(datetimeStr) {
        const cleanStr = datetimeStr.replace(/<br\s*\/?>/gi, ' ');
        const[datePart, timePart, ampm] = cleanStr.split(' ');
        const[y, m, d] = datePart.split('-');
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

    function initFilterMenu() {
        const uniqueStaff =[...new Set(State.logs.map(log => log.staff.replace(/<br\s*\/?>/gi, ' ')))];
        
        uniqueStaff.forEach(staff => {
            const div = document.createElement('div');
            div.className = 'select-item staff-option';
            div.dataset.value = staff;
            div.innerText = staff;
            staffListDropdown.appendChild(div);
        });
        
        filterIcon.parentElement.addEventListener('click', (e) => {
            e.stopPropagation();
            filterDropdown.classList.toggle('select-hide');
            staffListDropdown.classList.add('select-hide'); 
        });
        
        document.addEventListener("click", function (e) {
            if (!e.target.closest('#filter-menu-container')) {
                filterDropdown.classList.add('select-hide');
                staffListDropdown.classList.add('select-hide');
            }
            if (!e.target.closest('.year-select')) {
                document.querySelectorAll('.year-list').forEach(list => list.classList.add('select-hide'));
            }
        });
        
        filterDropdown.addEventListener('click', (e) => {
            const opt = e.target.closest('.sort-option');
            if (!opt) return;
            e.stopPropagation();
            
            document.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            State.sortBy = opt.dataset.sort;
        });
        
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
        
        sortDirBtn.addEventListener('click', () => {
            sortDirIcon.classList.toggle('asc');
            State.sortDir = sortDirIcon.classList.contains('asc') ? 'asc' : 'desc';
        });
        
        searchBtn.addEventListener('click', () => {
            filterDropdown.classList.add('select-hide');
            executeSearch();
        });

        clearBtn.addEventListener('click', () => {
            State.startDate = null;
            State.endDate = null;
            State.startContext = new Date(2026, 3, 1);
            State.endContext = new Date(2026, 3, 1);
            State.sortBy = 'datetime';
            State.sortDir = 'desc';
            State.staffFilter = 'all';

            staffSelectText.innerText = 'All Staff';
            document.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
            const defaultSort = document.querySelector('.sort-option[data-sort="datetime"]');
            if(defaultSort) defaultSort.classList.add('active');
            sortDirIcon.classList.remove('asc');

            updateCalendars();
            executeSearch();
        });

        pagePrev.addEventListener('click', () => {
            if (State.currentPage > 1) {
                State.currentPage--;
                renderTableRows();
            }
        });

        pageNext.addEventListener('click', () => {
            const totalPages = Math.ceil(State.filteredLogs.length / State.itemsPerPage) || 1;
            if (State.currentPage < totalPages) {
                State.currentPage++;
                renderTableRows();
            }
        });
    }

    function executeSearch() {
        let filtered = [...State.logs];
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
        if (State.staffFilter !== 'all') {
            filtered = filtered.filter(log => log.staff.replace(/<br\s*\/?>/gi, ' ') === State.staffFilter);
        }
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
        
        State.filteredLogs = filtered;
        State.currentPage = 1; 
        renderTableRows();
    }
    
    function renderTableRows() {
        tbody.innerHTML = ""; 
        const totalPages = Math.ceil(State.filteredLogs.length / State.itemsPerPage) || 1;
        
        if (State.currentPage > totalPages) State.currentPage = totalPages;
        
        const startIndex = (State.currentPage - 1) * State.itemsPerPage;
        const pageData = State.filteredLogs.slice(startIndex, startIndex + State.itemsPerPage);

        if (State.filteredLogs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="padding: 20px; color: #666; height: 312px; text-align: center; vertical-align: middle;">No logs found matching selected filters.</td></tr>`;
        } else {
            pageData.forEach(row => {
                const tr = document.createElement("tr");
                const safeMessage = encodeURIComponent(row.message || "<p>Message not found.</p>");
                const safeSubject = encodeURIComponent(row.subject || "");
                const safeTemplate = encodeURIComponent(row.template || "None");
                
                tr.innerHTML = `
                    <td>${row.datetime}</td><td>${row.subject}</td>
                    <td>${row.staff}</td><td>${row.sentTo}</td>
                    <td><button class="btn-view-edit" data-message="${safeMessage}" data-subject="${safeSubject}" data-template="${safeTemplate}">View /<br>Edit</button></td>
                `;
                tbody.appendChild(tr);
            });

            const emptyCount = State.itemsPerPage - pageData.length;
            for(let i = 0; i < emptyCount; i++) {
                const tr = document.createElement("tr");
                tr.classList.add("empty-row");
                tr.innerHTML = `<td>&nbsp;</td><td></td><td></td><td></td><td></td>`;
                tbody.appendChild(tr);
            }
        }

        pageNum.innerText = State.currentPage;
        pagePrev.style.visibility = State.currentPage > 1 ? 'visible' : 'hidden';
        pageNext.style.visibility = State.currentPage < totalPages ? 'visible' : 'hidden';
    }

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
        
        const yearRange = Array.from({length: 16}, (_, i) => 2015 + i);
        let yearListHTML = '';
        yearRange.forEach(y => {
            const isActive = y === year ? ' active' : '';
            yearListHTML += `<div class="select-item year-item${isActive}" data-year="${y}" style="padding: 6px 8px; font-size: 11px; border-bottom: 1px solid #F3F4F6;">${y}</div>`;
        });

        head.innerHTML = `
            <div class="cal-month-year" style="display: flex; align-items: center; gap: 5px;">
                <span class="cal-month" style="font-size: 12px;">${months[month]}</span>
                <div class="custom-select year-select" style="width: auto; min-width: 55px;">
                    <div class="select-selected year-selected-text" style="padding: 2px 6px; font-size: 11px; gap: 4px;">${year}</div>
                    <div class="select-items select-hide year-list" style="font-size: 11px; max-height: 120px; text-align: left; overflow-y: auto;">
                        ${yearListHTML}
                    </div>
                </div>
            </div>
            <span class="cal-arrows">
                <span class="prev-month">◀</span> ● <span class="next-month">▶</span>
            </span>
        `;

        const yearSelectedText = head.querySelector('.year-selected-text');
        const yearList = head.querySelector('.year-list');
        const yearItems = head.querySelectorAll('.year-item');

        yearSelectedText.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.year-list').forEach(list => {
                if(list !== yearList) list.classList.add('select-hide');
            });
            const isOpening = yearList.classList.contains('select-hide');
            yearList.classList.toggle('select-hide');

            if (isOpening) {
                const activeItem = Array.from(yearItems).find(item => item.getAttribute('data-year') === year.toString());
                if (activeItem) {
                    yearList.scrollTop = activeItem.offsetTop - (yearList.clientHeight / 2) + (activeItem.clientHeight / 2);
                }
            }
        });

        yearItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const selectedYear = parseInt(item.getAttribute('data-year'), 10);
                contextDate.setFullYear(selectedYear);
                
                if (!State.startDate && !State.endDate) {
                    State.startContext.setFullYear(selectedYear);
                    State.endContext.setFullYear(selectedYear);
                }
                yearList.classList.add('select-hide');
                updateCalendars();
            });
        });

        head.querySelector('.prev-month').addEventListener('click', () => { contextDate.setMonth(month - 1); updateCalendars(); });
        head.querySelector('.next-month').addEventListener('click', () => { contextDate.setMonth(month + 1); updateCalendars(); });
        
        grid.innerHTML = '';
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        
        for (let i = firstDay - 1; i >= 0; i--) { 
            const span = document.createElement('span');
            span.className = 'fade';
            span.textContent = daysInPrevMonth - i;
            grid.appendChild(span);
        }
        
        for (let i = 1; i <= daysInMonth; i++) {
            const span = document.createElement('span');
            span.textContent = i;
            
            const cellDate = new Date(year, month, i);
            cellDate.setHours(0,0,0,0);
            
            const time = cellDate.getTime();
            const startT = State.startDate ? State.startDate.getTime() : null;
            const endT = State.endDate ? State.endDate.getTime() : null;

            if (startT && endT && time >= startT && time <= endT) {
                span.classList.add('in-range');
            }
            
            if (isStartCalendar && startT && time === startT) span.classList.add('active');
            if (!isStartCalendar && endT && time === endT) span.classList.add('active');
            
            span.addEventListener('click', () => {
                const clickedDate = new Date(year, month, i);
                clickedDate.setHours(0,0,0,0);
                
                if (isStartCalendar) {
                    State.startDate = new Date(clickedDate);
                    if (State.endDate && State.startDate.getTime() > State.endDate.getTime()) {
                        State.endDate = new Date(State.startDate);
                        State.endContext = new Date(State.startDate); 
                    }
                } else {
                    State.endDate = new Date(clickedDate);
                    if (State.startDate && State.endDate.getTime() < State.startDate.getTime()) {
                        State.startDate = new Date(State.endDate);
                        State.startContext = new Date(State.endDate); 
                    }
                }
                updateCalendars(); 
            });
            grid.appendChild(span);
        }
        
        const remaining = 42 - grid.children.length; 
        for (let i = 1; i <= remaining; i++) { 
            const span = document.createElement('span');
            span.className = 'fade';
            span.textContent = i;
            grid.appendChild(span);
        }
    }

    function initDuplicateWarnings(data) {
        const container = document.querySelector('.warning-banner-container');
        const btn = document.getElementById('duplicate-warning-btn');
        const dropdown = document.getElementById('duplicate-dropdown');
        const arrow = document.getElementById('duplicate-arrow');
        
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', () => {
            dropdown.classList.toggle('open');
            arrow.textContent = dropdown.classList.contains('open') ? '▲' : '▼';
        });

        let today = new Date();
        if (data && data.length > 0) {
            const allDates = data.map(log => parseLogDate(log.datetime));
            today = new Date(Math.max(...allDates));
        }
        
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 7);
        
        let dismissedGroups = State.dismissedSeriousWarnings;
        let adjList = {};
        
        for(let i=0; i<data.length; i++) {
            for(let j=i+1; j<data.length; j++) {
                let logA = data[i];
                let logB = data[j];
                
                let sameSubj = logA.subject === logB.subject;
                let sameTemp = logA.template && logB.template && logA.template !== 'None' && logA.template === logB.template;
                
                if (sameSubj || sameTemp) {
                    let d1 = parseLogDate(logA.datetime);
                    let d2 = parseLogDate(logB.datetime);
                    let diffDays = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);
                    
                    if (diffDays <= 7) {
                        if(!adjList[logA.id]) adjList[logA.id] = new Set();
                        if(!adjList[logB.id]) adjList[logB.id] = new Set();
                        adjList[logA.id].add(logB.id);
                        adjList[logB.id].add(logA.id);
                    }
                }
            }
        }

        let visited = new Set();
        let seriousGroups =[];
        let seriousLogIds = new Set();

        data.forEach(log => {
            let d = parseLogDate(log.datetime);
            let isRecent = d >= oneWeekAgo && d <= today;

            if (isRecent && adjList[log.id] && !visited.has(log.id)) {
                let group = [];
                let q = [log.id];
                visited.add(log.id);
                
                while(q.length > 0) {
                    let currId = q.shift();
                    let currLog = data.find(l => l.id === currId);
                    group.push(currLog);
                    seriousLogIds.add(currId);
                    
                    if (adjList[currId]) {
                        adjList[currId].forEach(neighbor => {
                            if(!visited.has(neighbor)) {
                                visited.add(neighbor);
                                q.push(neighbor);
                            }
                        });
                    }
                }

                let groupId = group.map(l => l.id).sort().join('_');
                
                if (!dismissedGroups.includes(groupId)) {
                    seriousGroups.push({ groupId, logs: group });
                } else {
                    group.forEach(l => seriousLogIds.add(l.id));
                }
            }
        });

        let standardLogs = data.filter(log => {
            let d = parseLogDate(log.datetime);
            let isRecent = d >= oneWeekAgo && d <= today;
            return isRecent && !seriousLogIds.has(log.id);
        });

        dropdown.innerHTML = '';
        
        if (seriousGroups.length > 0) {
            container.classList.add('serious-active');
            dropdown.innerHTML += `<div class="dup-header serious-header">Serious Warnings (Duplicates Sent Within 7 Days)</div>`;
            seriousGroups.forEach(g => {
                const div = document.createElement('div');
                div.className = 'duplicate-item serious';
                let recentLog = g.logs.sort((a,b) => parseLogDate(b.datetime) - parseLogDate(a.datetime))[0];
                let safeGroup = encodeURIComponent(JSON.stringify(g.logs));

                div.innerHTML = `
                    <div class="dup-info">
                        <strong>Duplicate Group: ${recentLog.subject.replace(/<br\s*\/?>/gi, ' ')}</strong><br>
                        ${g.logs.length} messages matching this subject/template were sent within 7 days.
                    </div>
                    <div class="dup-actions">
                        <button class="btn-review-dup" data-group="${safeGroup}">Review</button>
                        <button class="btn-dismiss-dup" data-groupid="${g.groupId}">Dismiss</button>
                    </div>
                `;
                dropdown.appendChild(div);
            });
        } else {
            container.classList.remove('serious-active');
        }

        if (standardLogs.length > 0) {
            dropdown.innerHTML += `<div class="dup-header standard-header">Recent Volume (Sent in last 7 days)</div>`;
            standardLogs.forEach(log => {
                const div = document.createElement('div');
                div.className = 'duplicate-item standard';
                let safeGroup = encodeURIComponent(JSON.stringify([log]));
                div.innerHTML = `
                    <div class="dup-info">
                        <strong>${log.subject.replace(/<br\s*\/?>/gi, ' ')}</strong><br>
                        Sent to ${log.sentTo} on ${log.datetime.replace(/<br\s*\/?>/gi, ' at ')}
                    </div>
                    <div class="dup-actions">
                        <button class="btn-review-dup" data-group="${safeGroup}">Review</button>
                    </div>
                `;
                dropdown.appendChild(div);
            });
        }

        if (seriousGroups.length === 0 && standardLogs.length === 0) {
            dropdown.innerHTML = `<div class="duplicate-empty">No recent messages or warnings.</div>`;
        }

        if (!window.dupListenerAdded) {
            document.addEventListener('click', (e) => {
                const dismissBtn = e.target.closest('.btn-dismiss-dup');
                if (dismissBtn) {
                    const groupId = dismissBtn.getAttribute('data-groupid');
                    if (!State.dismissedSeriousWarnings.includes(groupId)) {
                        State.dismissedSeriousWarnings.push(groupId);
                    }
                    initDuplicateWarnings(State.logs);
                }
                
                const reviewBtn = e.target.closest('.btn-review-dup');
                if (reviewBtn) {
                    const group = JSON.parse(decodeURIComponent(reviewBtn.getAttribute('data-group')));
                    const currentId = group[0].id;
                    
                    const event = new CustomEvent('openModalCompare', { detail: { group, currentId } });
                    window.dispatchEvent(event);
                }
            });
            window.dupListenerAdded = true;
        }
    }
=======
document.addEventListener("DOMContentLoaded", async () => {
    const tbody = document.getElementById("notifications-tbody");
    
    const State = {
        startDate: null,
        endDate: null,
        startContext: new Date(2026, 3, 1),
        endContext: new Date(2026, 3, 1),
        logs: [],
        filteredLogs:[],
        sortBy: 'datetime',
        sortDir: 'desc',
        staffFilter: 'all',
        currentPage: 1,
        itemsPerPage: 6,
        dismissedSeriousWarnings:[]
    };

    const filterIcon = document.getElementById('filter-icon');
    const filterDropdown = document.getElementById('filter-dropdown');
    const sortDirBtn = document.getElementById('sort-dir-btn');
    const sortDirIcon = document.getElementById('sort-dir-icon');
    const staffSelectText = document.getElementById('staff-selected-text');
    const staffListDropdown = document.getElementById('staff-list');
    const searchBtn = document.getElementById('search-logs-btn');
    const clearBtn = document.getElementById('clear-filters-btn');
    const pagePrev = document.getElementById('page-prev');
    const pageNext = document.getElementById('page-next');
    const pageNum = document.getElementById('page-num');
    
    try {
        const response = await fetch('/api/notifications');
        if (!response.ok) throw new Error('API unavailable');
        State.logs = await response.json();
    } catch (error) {
        console.warn("Could not connect to API. Falling back to mock data.", error);
        try {
            const fallbackResponse = await fetch('/scripts/data/mock-notification.json');
            State.logs = await fallbackResponse.json();
        } catch(fallbackError) {
            State.logs =[];
        }
    }
    
    initDuplicateWarnings(State.logs);
    initFilterMenu();
    updateCalendars(); 
    executeSearch();

    function parseLogDate(datetimeStr) {
        const cleanStr = datetimeStr.replace(/<br\s*\/?>/gi, ' ');
        const[datePart, timePart, ampm] = cleanStr.split(' ');
        const[y, m, d] = datePart.split('-');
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

    function initFilterMenu() {
        const uniqueStaff =[...new Set(State.logs.map(log => log.staff.replace(/<br\s*\/?>/gi, ' ')))];
        
        uniqueStaff.forEach(staff => {
            const div = document.createElement('div');
            div.className = 'select-item staff-option';
            div.dataset.value = staff;
            div.innerText = staff;
            staffListDropdown.appendChild(div);
        });
        
        filterIcon.parentElement.addEventListener('click', (e) => {
            e.stopPropagation();
            filterDropdown.classList.toggle('select-hide');
            staffListDropdown.classList.add('select-hide'); 
        });
        
        document.addEventListener("click", function (e) {
            if (!e.target.closest('#filter-menu-container')) {
                filterDropdown.classList.add('select-hide');
                staffListDropdown.classList.add('select-hide');
            }
            if (!e.target.closest('.year-select')) {
                document.querySelectorAll('.year-list').forEach(list => list.classList.add('select-hide'));
            }
        });
        
        filterDropdown.addEventListener('click', (e) => {
            const opt = e.target.closest('.sort-option');
            if (!opt) return;
            e.stopPropagation();
            
            document.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            State.sortBy = opt.dataset.sort;
        });
        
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
        
        sortDirBtn.addEventListener('click', () => {
            sortDirIcon.classList.toggle('asc');
            State.sortDir = sortDirIcon.classList.contains('asc') ? 'asc' : 'desc';
        });
        
        searchBtn.addEventListener('click', () => {
            filterDropdown.classList.add('select-hide');
            executeSearch();
        });

        clearBtn.addEventListener('click', () => {
            State.startDate = null;
            State.endDate = null;
            State.startContext = new Date(2026, 3, 1);
            State.endContext = new Date(2026, 3, 1);
            State.sortBy = 'datetime';
            State.sortDir = 'desc';
            State.staffFilter = 'all';

            staffSelectText.innerText = 'All Staff';
            document.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
            const defaultSort = document.querySelector('.sort-option[data-sort="datetime"]');
            if(defaultSort) defaultSort.classList.add('active');
            sortDirIcon.classList.remove('asc');

            updateCalendars();
            executeSearch();
        });

        pagePrev.addEventListener('click', () => {
            if (State.currentPage > 1) {
                State.currentPage--;
                renderTableRows();
            }
        });

        pageNext.addEventListener('click', () => {
            const totalPages = Math.ceil(State.filteredLogs.length / State.itemsPerPage) || 1;
            if (State.currentPage < totalPages) {
                State.currentPage++;
                renderTableRows();
            }
        });
    }

    function executeSearch() {
        let filtered = [...State.logs];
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
        if (State.staffFilter !== 'all') {
            filtered = filtered.filter(log => log.staff.replace(/<br\s*\/?>/gi, ' ') === State.staffFilter);
        }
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
        
        State.filteredLogs = filtered;
        State.currentPage = 1; 
        renderTableRows();
    }
    
    function renderTableRows() {
        tbody.innerHTML = ""; 
        const totalPages = Math.ceil(State.filteredLogs.length / State.itemsPerPage) || 1;
        
        if (State.currentPage > totalPages) State.currentPage = totalPages;
        
        const startIndex = (State.currentPage - 1) * State.itemsPerPage;
        const pageData = State.filteredLogs.slice(startIndex, startIndex + State.itemsPerPage);

        if (State.filteredLogs.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="padding: 20px; color: #666; height: 312px; text-align: center; vertical-align: middle;">No logs found matching selected filters.</td></tr>`;
        } else {
            pageData.forEach(row => {
                const tr = document.createElement("tr");
                const safeMessage = encodeURIComponent(row.message || "<p>Message not found.</p>");
                const safeSubject = encodeURIComponent(row.subject || "");
                const safeTemplate = encodeURIComponent(row.template || "None");
                
                tr.innerHTML = `
                    <td>${row.datetime}</td><td>${row.subject}</td>
                    <td>${row.staff}</td><td>${row.sentTo}</td>
                    <td><button class="btn-view-edit" data-message="${safeMessage}" data-subject="${safeSubject}" data-template="${safeTemplate}">View /<br>Edit</button></td>
                `;
                tbody.appendChild(tr);
            });

            const emptyCount = State.itemsPerPage - pageData.length;
            for(let i = 0; i < emptyCount; i++) {
                const tr = document.createElement("tr");
                tr.classList.add("empty-row");
                tr.innerHTML = `<td>&nbsp;</td><td></td><td></td><td></td><td></td>`;
                tbody.appendChild(tr);
            }
        }

        pageNum.innerText = State.currentPage;
        pagePrev.style.visibility = State.currentPage > 1 ? 'visible' : 'hidden';
        pageNext.style.visibility = State.currentPage < totalPages ? 'visible' : 'hidden';
    }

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
        
        const yearRange = Array.from({length: 16}, (_, i) => 2015 + i);
        let yearListHTML = '';
        yearRange.forEach(y => {
            const isActive = y === year ? ' active' : '';
            yearListHTML += `<div class="select-item year-item${isActive}" data-year="${y}" style="padding: 6px 8px; font-size: 11px; border-bottom: 1px solid #F3F4F6;">${y}</div>`;
        });

        head.innerHTML = `
            <div class="cal-month-year" style="display: flex; align-items: center; gap: 5px;">
                <span class="cal-month" style="font-size: 12px;">${months[month]}</span>
                <div class="custom-select year-select" style="width: auto; min-width: 55px;">
                    <div class="select-selected year-selected-text" style="padding: 2px 6px; font-size: 11px; gap: 4px;">${year}</div>
                    <div class="select-items select-hide year-list" style="font-size: 11px; max-height: 120px; text-align: left; overflow-y: auto;">
                        ${yearListHTML}
                    </div>
                </div>
            </div>
            <span class="cal-arrows">
                <span class="prev-month">◀</span> ● <span class="next-month">▶</span>
            </span>
        `;

        const yearSelectedText = head.querySelector('.year-selected-text');
        const yearList = head.querySelector('.year-list');
        const yearItems = head.querySelectorAll('.year-item');

        yearSelectedText.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.year-list').forEach(list => {
                if(list !== yearList) list.classList.add('select-hide');
            });
            const isOpening = yearList.classList.contains('select-hide');
            yearList.classList.toggle('select-hide');

            if (isOpening) {
                const activeItem = Array.from(yearItems).find(item => item.getAttribute('data-year') === year.toString());
                if (activeItem) {
                    yearList.scrollTop = activeItem.offsetTop - (yearList.clientHeight / 2) + (activeItem.clientHeight / 2);
                }
            }
        });

        yearItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const selectedYear = parseInt(item.getAttribute('data-year'), 10);
                contextDate.setFullYear(selectedYear);
                
                if (!State.startDate && !State.endDate) {
                    State.startContext.setFullYear(selectedYear);
                    State.endContext.setFullYear(selectedYear);
                }
                yearList.classList.add('select-hide');
                updateCalendars();
            });
        });

        head.querySelector('.prev-month').addEventListener('click', () => { contextDate.setMonth(month - 1); updateCalendars(); });
        head.querySelector('.next-month').addEventListener('click', () => { contextDate.setMonth(month + 1); updateCalendars(); });
        
        grid.innerHTML = '';
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        
        for (let i = firstDay - 1; i >= 0; i--) { 
            const span = document.createElement('span');
            span.className = 'fade';
            span.textContent = daysInPrevMonth - i;
            grid.appendChild(span);
        }
        
        for (let i = 1; i <= daysInMonth; i++) {
            const span = document.createElement('span');
            span.textContent = i;
            
            const cellDate = new Date(year, month, i);
            cellDate.setHours(0,0,0,0);
            
            const time = cellDate.getTime();
            const startT = State.startDate ? State.startDate.getTime() : null;
            const endT = State.endDate ? State.endDate.getTime() : null;

            if (startT && endT && time >= startT && time <= endT) {
                span.classList.add('in-range');
            }
            
            if (isStartCalendar && startT && time === startT) span.classList.add('active');
            if (!isStartCalendar && endT && time === endT) span.classList.add('active');
            
            span.addEventListener('click', () => {
                const clickedDate = new Date(year, month, i);
                clickedDate.setHours(0,0,0,0);
                
                if (isStartCalendar) {
                    State.startDate = new Date(clickedDate);
                    if (State.endDate && State.startDate.getTime() > State.endDate.getTime()) {
                        State.endDate = new Date(State.startDate);
                        State.endContext = new Date(State.startDate); 
                    }
                } else {
                    State.endDate = new Date(clickedDate);
                    if (State.startDate && State.endDate.getTime() < State.startDate.getTime()) {
                        State.startDate = new Date(State.endDate);
                        State.startContext = new Date(State.endDate); 
                    }
                }
                updateCalendars(); 
            });
            grid.appendChild(span);
        }
        
        const remaining = 42 - grid.children.length; 
        for (let i = 1; i <= remaining; i++) { 
            const span = document.createElement('span');
            span.className = 'fade';
            span.textContent = i;
            grid.appendChild(span);
        }
    }

    function initDuplicateWarnings(data) {
        const container = document.querySelector('.warning-banner-container');
        const btn = document.getElementById('duplicate-warning-btn');
        const dropdown = document.getElementById('duplicate-dropdown');
        const arrow = document.getElementById('duplicate-arrow');
        
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', () => {
            dropdown.classList.toggle('open');
            arrow.textContent = dropdown.classList.contains('open') ? '▲' : '▼';
        });

        let today = new Date();
        if (data && data.length > 0) {
            const allDates = data.map(log => parseLogDate(log.datetime));
            today = new Date(Math.max(...allDates));
        }
        
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 7);
        
        let dismissedGroups = State.dismissedSeriousWarnings;
        let adjList = {};
        
        for(let i=0; i<data.length; i++) {
            for(let j=i+1; j<data.length; j++) {
                let logA = data[i];
                let logB = data[j];
                
                let sameSubj = logA.subject === logB.subject;
                let sameTemp = logA.template && logB.template && logA.template !== 'None' && logA.template === logB.template;
                
                if (sameSubj || sameTemp) {
                    let d1 = parseLogDate(logA.datetime);
                    let d2 = parseLogDate(logB.datetime);
                    let diffDays = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);
                    
                    if (diffDays <= 7) {
                        if(!adjList[logA.id]) adjList[logA.id] = new Set();
                        if(!adjList[logB.id]) adjList[logB.id] = new Set();
                        adjList[logA.id].add(logB.id);
                        adjList[logB.id].add(logA.id);
                    }
                }
            }
        }

        let visited = new Set();
        let seriousGroups =[];
        let seriousLogIds = new Set();

        data.forEach(log => {
            let d = parseLogDate(log.datetime);
            let isRecent = d >= oneWeekAgo && d <= today;

            if (isRecent && adjList[log.id] && !visited.has(log.id)) {
                let group = [];
                let q = [log.id];
                visited.add(log.id);
                
                while(q.length > 0) {
                    let currId = q.shift();
                    let currLog = data.find(l => l.id === currId);
                    group.push(currLog);
                    seriousLogIds.add(currId);
                    
                    if (adjList[currId]) {
                        adjList[currId].forEach(neighbor => {
                            if(!visited.has(neighbor)) {
                                visited.add(neighbor);
                                q.push(neighbor);
                            }
                        });
                    }
                }

                let groupId = group.map(l => l.id).sort().join('_');
                
                if (!dismissedGroups.includes(groupId)) {
                    seriousGroups.push({ groupId, logs: group });
                } else {
                    group.forEach(l => seriousLogIds.add(l.id));
                }
            }
        });

        let standardLogs = data.filter(log => {
            let d = parseLogDate(log.datetime);
            let isRecent = d >= oneWeekAgo && d <= today;
            return isRecent && !seriousLogIds.has(log.id);
        });

        dropdown.innerHTML = '';
        
        if (seriousGroups.length > 0) {
            container.classList.add('serious-active');
            dropdown.innerHTML += `<div class="dup-header serious-header">Serious Warnings (Duplicates Sent Within 7 Days)</div>`;
            seriousGroups.forEach(g => {
                const div = document.createElement('div');
                div.className = 'duplicate-item serious';
                let recentLog = g.logs.sort((a,b) => parseLogDate(b.datetime) - parseLogDate(a.datetime))[0];
                let safeGroup = encodeURIComponent(JSON.stringify(g.logs));

                div.innerHTML = `
                    <div class="dup-info">
                        <strong>Duplicate Group: ${recentLog.subject.replace(/<br\s*\/?>/gi, ' ')}</strong><br>
                        ${g.logs.length} messages matching this subject/template were sent within 7 days.
                    </div>
                    <div class="dup-actions">
                        <button class="btn-review-dup" data-group="${safeGroup}">Review</button>
                        <button class="btn-dismiss-dup" data-groupid="${g.groupId}">Dismiss</button>
                    </div>
                `;
                dropdown.appendChild(div);
            });
        } else {
            container.classList.remove('serious-active');
        }

        if (standardLogs.length > 0) {
            dropdown.innerHTML += `<div class="dup-header standard-header">Recent Volume (Sent in last 7 days)</div>`;
            standardLogs.forEach(log => {
                const div = document.createElement('div');
                div.className = 'duplicate-item standard';
                let safeGroup = encodeURIComponent(JSON.stringify([log]));
                div.innerHTML = `
                    <div class="dup-info">
                        <strong>${log.subject.replace(/<br\s*\/?>/gi, ' ')}</strong><br>
                        Sent to ${log.sentTo} on ${log.datetime.replace(/<br\s*\/?>/gi, ' at ')}
                    </div>
                    <div class="dup-actions">
                        <button class="btn-review-dup" data-group="${safeGroup}">Review</button>
                    </div>
                `;
                dropdown.appendChild(div);
            });
        }

        if (seriousGroups.length === 0 && standardLogs.length === 0) {
            dropdown.innerHTML = `<div class="duplicate-empty">No recent messages or warnings.</div>`;
        }

        if (!window.dupListenerAdded) {
            document.addEventListener('click', (e) => {
                const dismissBtn = e.target.closest('.btn-dismiss-dup');
                if (dismissBtn) {
                    const groupId = dismissBtn.getAttribute('data-groupid');
                    if (!State.dismissedSeriousWarnings.includes(groupId)) {
                        State.dismissedSeriousWarnings.push(groupId);
                    }
                    initDuplicateWarnings(State.logs);
                }
                
                const reviewBtn = e.target.closest('.btn-review-dup');
                if (reviewBtn) {
                    const group = JSON.parse(decodeURIComponent(reviewBtn.getAttribute('data-group')));
                    const currentId = group[0].id;
                    
                    const event = new CustomEvent('openModalCompare', { detail: { group, currentId } });
                    window.dispatchEvent(event);
                }
            });
            window.dupListenerAdded = true;
        }
    }
>>>>>>> billy-c-sprint-2-sms
});