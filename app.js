// Rise To-Do App - JavaScript Logic

// --- App State ---
let state = {
    profile: {
        name: "Deni",
        role: "Fullstack"
    },
    tasks: [],
    filters: {
        search: "",
        dateTab: "all", // "all", "today", "overdue"
        specificDate: ""
    },
    activeMobileColumn: "todoColumn" // "todoColumn" or "doneColumn"
};

// --- Month & Day Translations (Indonesian) ---
const DAYS_INDONESIAN = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS_INDONESIAN = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

// --- Helper Functions ---
function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateObj) {
    const dayName = DAYS_INDONESIAN[dateObj.getDay()];
    const dateNum = dateObj.getDate();
    const monthName = MONTHS_INDONESIAN[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    return `${dayName}, ${dateNum} ${monthName} ${year}`;
}

function formatTime(dateObj) {
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    const seconds = String(dateObj.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

function formatDateFromString(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayName = DAYS_INDONESIAN[dateObj.getDay()];
    const dateNum = dateObj.getDate();
    const monthName = MONTHS_INDONESIAN[dateObj.getMonth()];
    return `${dayName}, ${dateNum} ${monthName}`;
}

function isTaskOverdue(task) {
    if (task.completed) return false;
    if (!task.dueDate) return false;
    const todayStr = getTodayString();
    return task.dueDate < todayStr;
}

// --- Live Clock ---
function startLiveClock() {
    const liveTimeEl = document.getElementById('liveTime');
    const liveDateEl = document.getElementById('liveDate');
    
    function updateClock() {
        const now = new Date();
        if (liveTimeEl) liveTimeEl.textContent = formatTime(now);
        if (liveDateEl) liveDateEl.textContent = formatDisplayDate(now);
    }
    
    updateClock();
    setInterval(updateClock, 1000);
}

// --- Local Storage Operations ---
function saveStateToLocalStorage() {
    localStorage.setItem('rise_profile', JSON.stringify(state.profile));
    localStorage.setItem('rise_tasks', JSON.stringify(state.tasks));
}

function loadStateFromLocalStorage() {
    const savedProfile = localStorage.getItem('rise_profile');
    if (savedProfile) {
        state.profile = JSON.parse(savedProfile);
    }
    
    const savedTasks = localStorage.getItem('rise_tasks');
    if (savedTasks) {
        state.tasks = JSON.parse(savedTasks);
    } else {
        // Sample tasks for initial beautiful presentation
        state.tasks = [
            {
                id: "sample-1",
                text: "Melakukan setup repository project To-Do list premium",
                priority: "high",
                createdDate: formatDisplayDate(new Date()),
                createdTime: formatTime(new Date()),
                createdDateRaw: getTodayString(),
                dueDate: getTodayString(),
                completed: true,
                completedDate: formatDisplayDate(new Date()) + " " + formatTime(new Date())
            },
            {
                id: "sample-2",
                text: "Mendesain layout UI Glassmorphism & skema warna gelap",
                priority: "medium",
                createdDate: formatDisplayDate(new Date()),
                createdTime: formatTime(new Date()),
                createdDateRaw: getTodayString(),
                dueDate: getTodayString(),
                completed: false,
                completedDate: null
            },
            {
                id: "sample-3",
                text: "Menambahkan fitur pendeteksian task yang terlambat (overdue)",
                priority: "low",
                createdDate: formatDisplayDate(new Date()),
                createdTime: formatTime(new Date()),
                createdDateRaw: getTodayString(),
                dueDate: getTodayString(),
                completed: false,
                completedDate: null
            }
        ];
        saveStateToLocalStorage();
    }
}

// --- Toast Notification ---
function showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// --- Profile Rendering & Editing ---
function renderProfile() {
    const nameEl = document.getElementById('profileName');
    const roleEl = document.getElementById('profileRole');
    const avatarEl = document.getElementById('avatarInitial');
    
    if (nameEl) nameEl.textContent = state.profile.name;
    if (roleEl) roleEl.textContent = state.profile.role;
    
    if (avatarEl && state.profile.name) {
        const initials = state.profile.name
            .split(' ')
            .map(n => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
        avatarEl.textContent = initials || '?';
    }
}

function setupProfileEditing() {
    const nameEl = document.getElementById('profileName');
    const roleEl = document.getElementById('profileRole');
    
    const saveProfileChanges = () => {
        state.profile.name = nameEl.textContent.trim() || "User Name";
        state.profile.role = roleEl.textContent.trim() || "User Role";
        saveStateToLocalStorage();
        renderProfile();
    };

    [nameEl, roleEl].forEach(el => {
        if (!el) return;
        
        el.addEventListener('blur', saveProfileChanges);
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                el.blur();
            }
        });
    });
}

// --- Task Rendering & Management ---
function renderTasks() {
    const todoContainer = document.getElementById('todoTasksContainer');
    const doneContainer = document.getElementById('doneTasksContainer');
    
    const todoCountEl = document.getElementById('todoCount');
    const doneCountEl = document.getElementById('doneCount');
    const mobileTodoCountEl = document.getElementById('mobileTodoCount');
    const mobileDoneCountEl = document.getElementById('mobileDoneCount');
    
    if (!todoContainer || !doneContainer) return;
    
    // Clear containers
    todoContainer.innerHTML = "";
    doneContainer.innerHTML = "";
    
    // Filter tasks based on current filters
    const filteredTasks = state.tasks.filter(task => {
        // 1. Text Search Filter
        if (state.filters.search) {
            const query = state.filters.search.toLowerCase();
            if (!task.text.toLowerCase().includes(query)) {
                return false;
            }
        }
        
        // 2. Specific Date Picker Filter (Prioritized if set)
        if (state.filters.specificDate) {
            // Match task due date OR creation date
            const matchesDue = task.dueDate === state.filters.specificDate;
            const matchesCreated = task.createdDateRaw === state.filters.specificDate;
            return matchesDue || matchesCreated;
        }
        
        // 3. Tab Filters (Only if specificDate is not set)
        if (state.filters.dateTab === "today") {
            const todayStr = getTodayString();
            const matchesDue = task.dueDate === todayStr;
            const matchesCreated = task.createdDateRaw === todayStr;
            return matchesDue || matchesCreated;
        } else if (state.filters.dateTab === "overdue") {
            return isTaskOverdue(task);
        }
        
        return true;
    });
    
    const todoList = filteredTasks.filter(t => !t.completed);
    const doneList = filteredTasks.filter(t => t.completed);
    
    // Update Counts
    const todoCount = todoList.length;
    const doneCount = doneList.length;
    
    if (todoCountEl) todoCountEl.textContent = todoCount;
    if (doneCountEl) doneCountEl.textContent = doneCount;
    if (mobileTodoCountEl) mobileTodoCountEl.textContent = todoCount;
    if (mobileDoneCountEl) mobileDoneCountEl.textContent = doneCount;
    
    // Render To Do Column
    if (todoList.length === 0) {
        todoContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">☕</div>
                <p>Tidak ada agenda dalam antrean.</p>
            </div>
        `;
    } else {
        todoList.forEach(task => {
            const overdue = isTaskOverdue(task);
            const cardClass = overdue ? 'priority-overdue' : `priority-${task.priority}`;
            
            const card = document.createElement('div');
            card.className = `task-card ${cardClass}`;
            card.innerHTML = `
                <div class="checkbox-wrapper">
                    <div class="custom-checkbox" onclick="toggleTaskCompletion('${task.id}')" title="Tandai Selesai">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                </div>
                <div class="task-details">
                    <div class="task-description">${escapeHTML(task.text)}</div>
                    <div class="task-meta">
                        ${overdue 
                            ? `<span class="meta-badge meta-badge-overdue">Terlambat</span>` 
                            : `<span class="meta-badge meta-badge-${task.priority}">${task.priority}</span>`
                        }
                        <span class="meta-time">
                            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            Dibuat: ${task.createdDate}
                        </span>
                        ${task.dueDate 
                            ? `<span class="meta-due ${overdue ? 'is-overdue-text' : ''}">
                                 <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                 Deadline: ${formatDateFromString(task.dueDate)}
                               </span>`
                            : ''
                        }
                    </div>
                </div>
                <button class="btn-delete" onclick="deleteTask('${task.id}')" title="Hapus Tugas">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            todoContainer.appendChild(card);
        });
    }
    
    // Render Done Column
    if (doneList.length === 0) {
        doneContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎉</div>
                <p>Belum ada tugas selesai.</p>
            </div>
        `;
    } else {
        doneList.forEach(task => {
            const card = document.createElement('div');
            card.className = `task-card is-completed`;
            card.innerHTML = `
                <div class="checkbox-wrapper">
                    <div class="custom-checkbox" onclick="toggleTaskCompletion('${task.id}')" title="Kembalikan ke antrean">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                </div>
                <div class="task-details">
                    <div class="task-description">${escapeHTML(task.text)}</div>
                    <div class="task-meta">
                        <span class="meta-badge meta-badge-completed">Selesai</span>
                        <span class="meta-time">
                            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            Selesai: ${task.completedDate || 'Baru saja'}
                        </span>
                    </div>
                </div>
                <button class="btn-delete" onclick="deleteTask('${task.id}')" title="Hapus Tugas">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            doneContainer.appendChild(card);
        });
    }
    
    // Sync columns for mobile display
    updateMobileColumnDisplay();
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// --- CRUD Actions ---
window.toggleTaskCompletion = function(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            const now = new Date();
            task.completedDate = formatDisplayDate(now) + " " + formatTime(now);
            showToast("Tugas berhasil diselesaikan! 🎉");
        } else {
            task.completedDate = null;
            showToast("Tugas dikembalikan ke antrean.");
        }
        saveStateToLocalStorage();
        renderTasks();
    }
};

window.deleteTask = function(taskId) {
    state.tasks = state.tasks.filter(t => t.id !== taskId);
    showToast("Tugas berhasil dihapus.");
    saveStateToLocalStorage();
    renderTasks();
};

function setupFormSubmission() {
    const form = document.getElementById('taskForm');
    const textInput = document.getElementById('taskText');
    const dateInput = document.getElementById('dueDate');
    
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const text = textInput.value.trim();
        if (!text) return;
        
        // Find priority
        const priorityOption = document.querySelector('input[name="priority"]:checked');
        const priority = priorityOption ? priorityOption.value : 'low';
        
        const dueDate = dateInput.value;
        const now = new Date();
        
        const newTask = {
            id: 'task-' + Date.now(),
            text: text,
            priority: priority,
            createdDate: formatDisplayDate(now),
            createdTime: formatTime(now),
            createdDateRaw: getTodayString(),
            dueDate: dueDate || null,
            completed: false,
            completedDate: null
        };
        
        state.tasks.unshift(newTask);
        saveStateToLocalStorage();
        
        // Reset Inputs
        textInput.value = "";
        dateInput.value = "";
        
        // Reset priority radio to low
        document.getElementById('prioLow').checked = true;
        
        showToast("Tugas berhasil ditambahkan! 🚀");
        renderTasks();
    });
}

function setupGlobalActions() {
    const btnDeleteAll = document.getElementById('btnDeleteAll');
    if (btnDeleteAll) {
        btnDeleteAll.addEventListener('click', () => {
            if (state.tasks.length === 0) {
                showToast("Tidak ada tugas untuk dihapus.");
                return;
            }
            
            const confirmed = confirm("Apakah Anda yakin ingin menghapus seluruh agenda dalam list?");
            if (confirmed) {
                state.tasks = [];
                saveStateToLocalStorage();
                showToast("Seluruh agenda berhasil dihapus.");
                renderTasks();
            }
        });
    }
}

// --- Filtering & Tab Interactions ---
function setupFilters() {
    const searchInput = document.getElementById('searchTask');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const specificDateInput = document.getElementById('dateSpecificFilter');
    
    // 1. Text Search Input
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            state.filters.search = e.target.value;
            renderTasks();
        });
    }
    
    // 2. Tab Filter Buttons
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active style from all tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Clear specific date picker if tab is clicked
            if (specificDateInput) specificDateInput.value = "";
            state.filters.specificDate = "";
            
            state.filters.dateTab = btn.getAttribute('data-filter');
            renderTasks();
        });
    });
    
    // 3. Specific Date Picker
    if (specificDateInput) {
        specificDateInput.addEventListener('change', (e) => {
            state.filters.specificDate = e.target.value;
            
            // Clear active tab button styling when a specific date is selected
            tabBtns.forEach(b => b.classList.remove('active'));
            
            renderTasks();
        });
    }
}

// --- Mobile Navigation ---
function setupMobileNavigation() {
    const mobileTabs = document.querySelectorAll('.mobile-tab');
    
    mobileTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            mobileTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            state.activeMobileColumn = tab.getAttribute('data-target');
            updateMobileColumnDisplay();
        });
    });
}

function updateMobileColumnDisplay() {
    const todoCol = document.getElementById('todoColumn');
    const doneCol = document.getElementById('doneColumn');
    
    if (!todoCol || !doneCol) return;
    
    if (state.activeMobileColumn === "todoColumn") {
        todoCol.classList.add('mobile-active');
        doneCol.classList.remove('mobile-active');
    } else {
        todoCol.classList.remove('mobile-active');
        doneCol.classList.add('mobile-active');
    }
}

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
    startLiveClock();
    loadStateFromLocalStorage();
    renderProfile();
    setupProfileEditing();
    setupFormSubmission();
    setupGlobalActions();
    setupFilters();
    setupMobileNavigation();
    renderTasks();
});
