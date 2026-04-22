// Utility for generating unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Initial Mock Files
const initialFiles = [
    { id: generateId(), name: 'Project_Proposal.pdf', type: 'document', size: 2048000, date: new Date().toISOString(), isPrivate: false, favorite: true },
    { id: generateId(), name: 'Vacation_Photo.jpg', type: 'image', size: 4500000, date: new Date(Date.now() - 86400000).toISOString(), isPrivate: false, favorite: false },
    { id: generateId(), name: 'Intro_Video.mp4', type: 'video', size: 25000000, date: new Date(Date.now() - 186400000).toISOString(), isPrivate: false, favorite: false },
    { id: generateId(), name: 'Background_Music.mp3', type: 'audio', size: 6000000, date: new Date(Date.now() - 286400000).toISOString(), isPrivate: false, favorite: false },
    { id: generateId(), name: 'Secret_Passwords.txt', type: 'document', size: 2048, date: new Date(Date.now() - 386400000).toISOString(), isPrivate: true, favorite: false }
];

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupTheme();
    setupAuth();
    setupNavigation();
    setupDragDrop();
    setupUiEvents();
    updateStorageWidget();
}

// ================= THEME =================
function setupTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('cloudflow-theme') || 'light';
    
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    toggleBtn.addEventListener('click', () => {
        if (document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('cloudflow-theme', 'light');
            toggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('cloudflow-theme', 'dark');
            toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
    });
}

// ================= INITIALIZATION & AUTH CHECK =================
function setupAuth() {
    const sessionUser = sessionStorage.getItem('cloudflow-user');
    if (!sessionUser) {
        window.location.href = 'login.html';
        return;
    }
    
    document.getElementById('app-wrapper').style.display = 'flex';
    document.getElementById('dropdown-username').textContent = sessionUser;
    document.getElementById('user-avatar').textContent = sessionUser.charAt(0).toUpperCase();

    // Initialize files if first time
    if (!localStorage.getItem('cloudflow-files')) {
        localStorage.setItem('cloudflow-files', JSON.stringify(initialFiles));
    }

    document.getElementById('logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('cloudflow-user');
        sessionStorage.removeItem('vault-unlocked');
        window.location.href = 'login.html';
    });

    switchView('dashboard');
    refreshFilesUI();
}

// ================= NAVIGATION =================
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            const targetView = item.dataset.view;
            if (targetView !== 'private-vault') {
                sessionStorage.removeItem('vault-unlocked');
            }
            switchView(targetView, item.dataset.category);
        });
    });
}

function switchView(viewName, category = null) {
    // Hide all views
    document.querySelectorAll('.ui-view').forEach(v => v.classList.remove('active'));
    
    switch(viewName) {
        case 'dashboard':
            document.getElementById('view-dashboard').classList.add('active');
            refreshDashboard();
            break;
        case 'my-files':
            document.getElementById('view-files').classList.add('active');
            document.getElementById('files-view-title').textContent = 'My Files';
            document.getElementById('dropzone').style.display = 'block';
            renderFiles('all');
            break;
        case 'category':
            document.getElementById('view-files').classList.add('active');
            document.getElementById('files-view-title').textContent = category.charAt(0).toUpperCase() + category.slice(1);
            document.getElementById('dropzone').style.display = 'none';
            renderFiles('category', category);
            break;
        case 'private-vault':
            if (sessionStorage.getItem('vault-unlocked') === 'true') {
                 document.getElementById('view-files').classList.add('active');
                 document.getElementById('files-view-title').textContent = 'Private Vault';
                 document.getElementById('dropzone').style.display = 'block';
                 renderFiles('private');
            } else {
                 const storedPass = localStorage.getItem('vault-secret');
                 if (storedPass) {
                     window.location.href = 'vaultlogin.html';
                 } else {
                     window.location.href = 'vaultsignup.html';
                 }
            }
            break;
        case 'analytics':
            document.getElementById('view-analytics').classList.add('active');
            renderAnalytics();
            break;
        case 'about':
        case 'security':
        case 'overview':
            document.getElementById('view-static').classList.add('active');
            renderStaticPage(viewName);
            break;
    }
}

// ================= STATIC CONTENT =================
function renderStaticPage(page) {
    const container = document.getElementById('static-content-container');
    let html = '';
    if (page === 'about') {
        html = `<h2>About CloudFlow</h2><p>A modern, secure cloud storage platform designed for the future. Supports various file types, intelligent categorization, and highly secure private vault features.</p>`;
    } else if (page === 'security') {
        html = `<h2>Security Practices</h2><p>We use state-of-the-art mock LocalStorage encryption techniques! Your files in the Private Vault are protected by an additional mock layer of hashing.</p>`;
    } else if (page === 'overview') {
        html = `<h2>Platform Overview</h2><p>Drag and drop files seamlessly, monitor storage analytics in real-time, and manage everything with our offline-capable interface.</p>`;
    }
    container.innerHTML = html;
}

// ================= FILE LOGIC =================
function getFiles() {
    return JSON.parse(localStorage.getItem('cloudflow-files')) || [];
}

function saveFiles(files) {
    localStorage.setItem('cloudflow-files', JSON.stringify(files));
    updateStorageWidget();
}

function formatBytes(bytes, decimals = 2) {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function getIconForType(type) {
    switch(type) {
        case 'image': return 'fa-image icon-purple';
        case 'video': return 'fa-video icon-red';
        case 'audio': return 'fa-music icon-yellow';
        case 'document': return 'fa-file-alt icon-blue';
        default: return 'fa-solid fa-file';
    }
}

// ================= UPLOAD LOGIC =================
function setupDragDrop() {
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('file-input');
    
    // Also attach to dashboard upload btn
    const dashUpBtn = document.getElementById('dash-upload-btn');
    if(dashUpBtn) dashUpBtn.addEventListener('click', () => {
        document.querySelector('.nav-item[data-view="my-files"]').click();
        setTimeout(() => fileInput.click(), 100);
    });

    // Also attach to files view upload btn
    const filesUpBtn = document.getElementById('files-upload-btn');
    if(filesUpBtn) filesUpBtn.addEventListener('click', () => fileInput.click());

    if(dropzone) {
        dropzone.addEventListener('click', () => fileInput.click());

        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'), false);
        });

        dropzone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            handleFiles(files);
        });
    }

    if(fileInput) {
        fileInput.addEventListener('change', function() {
            handleFiles(this.files);
        });
    }

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
}

function handleFiles(files) {
    [...files].forEach(file => {
        uploadFile(file);
    });
}

function uploadFile(file) {
    // Determine type
    let fileType = 'other';
    if(file.type.startsWith('image/')) fileType = 'image';
    else if(file.type.startsWith('video/')) fileType = 'video';
    else if(file.type.startsWith('audio/')) fileType = 'audio';
    else if(file.type.includes('pdf') || file.type.includes('document')) fileType = 'document';

    // check if private view active
    const isPrivate = document.getElementById('files-view-title').textContent === 'Private Vault';

    // Simulate progress
    const progressContainer = document.getElementById('upload-progress-container');
    if(progressContainer) progressContainer.style.display = 'block';
    
    // Toast
    showToast(`Processing ${file.name}...`, 'info');

    const reader = new FileReader();
    reader.onload = (e) => {
        const newFile = {
            id: generateId(),
            name: file.name,
            type: fileType,
            size: file.size,
            date: new Date().toISOString(),
            isPrivate: isPrivate,
            favorite: false,
            data: e.target.result
        };

        setTimeout(() => {
            const allFiles = getFiles();
            allFiles.push(newFile);
            try {
                saveFiles(allFiles);
                if(progressContainer) progressContainer.style.display = 'none';
                showToast(`${file.name} uploaded successfully!`, 'success');
                refreshFilesUI();
            } catch (err) {
                if(progressContainer) progressContainer.style.display = 'none';
                showToast(`Failed: File is too large to store locally.`, 'error');
            }
        }, 800);
    };
    reader.readAsDataURL(file);
}

// ================= UI RENDERING =================
function renderFiles(mode, category = null) {
    const container = document.getElementById('main-files-container');
    container.innerHTML = '';
    let files = getFiles();

    if (mode === 'all') {
        files = files.filter(f => !f.isPrivate);
    } else if (mode === 'category') {
        files = files.filter(f => !f.isPrivate);
        if(category === 'photos') files = files.filter(f=>f.type==='image');
        else if (category === 'videos') files = files.filter(f=>f.type==='video');
        else if (category === 'music') files = files.filter(f=>f.type==='audio');
        else if (category === 'documents') files = files.filter(f=>f.type==='document');
    } else if (mode === 'private') {
        files = files.filter(f => f.isPrivate);
    }

    if (files.length === 0) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 3rem; color: var(--text-muted);">
            <i class="fa-solid fa-folder-open" style="font-size:3rem; margin-bottom:1rem;"></i>
            <p>No files found.</p>
        </div>`;
        return;
    }

    files.forEach(f => {
        container.appendChild(createFileElement(f));
    });
}

function createFileElement(file) {
    const div = document.createElement('div');
    div.className = 'file-card glass-effect';
    div.dataset.id = file.id;
    
    const iconClass = getIconForType(file.type);
    
    div.innerHTML = `
        <div class="file-icon-wrap">
            <i class="fa-solid ${iconClass}"></i>
        </div>
        <div class="file-name" title="${file.name}">${file.name}</div>
        <div class="file-meta">
            <span>${formatBytes(file.size)}</span>
            <span><i class="fa-solid fa-ellipsis-vertical file-menu-trigger"></i></span>
        </div>
    `;

    // Click on ellipsis for context menu
    div.querySelector('.file-menu-trigger').addEventListener('click', (e) => {
        e.stopPropagation();
        showContextMenu(e.pageX, e.pageY, file);
    });

    return div;
}

function refreshFilesUI() {
    const activeNav = document.querySelector('.nav-item.active');
    if (!activeNav) return;
    
    const view = activeNav.dataset.view;
    if(view === 'dashboard') refreshDashboard();
    else if(view === 'my-files') renderFiles('all');
    else if(view === 'category') renderFiles('category', activeNav.dataset.category);
    else if(view === 'private-vault' && sessionStorage.getItem('vault-unlocked')==='true') renderFiles('private');
}

function refreshDashboard() {
    const files = getFiles();
    const publicFiles = files.filter(f => !f.isPrivate);
    
    // Stats
    document.getElementById('stat-total-files').textContent = publicFiles.length;
    document.getElementById('stat-photos').textContent = publicFiles.filter(f => f.type === 'image').length;
    document.getElementById('stat-private').textContent = files.filter(f => f.isPrivate).length;

    // Quick Access (Favorites + recent)
    const quickGrid = document.getElementById('quick-access-grid');
    quickGrid.innerHTML = '';
    const quickFiles = publicFiles.filter(f => f.favorite).slice(0, 4);
    if(quickFiles.length < 4) {
        const remaining = 4 - quickFiles.length;
        const addFiles = publicFiles.filter(f => !f.favorite).slice(0, remaining);
        quickFiles.push(...addFiles);
    }
    
    quickFiles.forEach(f => {
        quickGrid.appendChild(createFileElement(f));
    });

    // Recent Files List
    const recentList = document.getElementById('recent-files-list');
    recentList.innerHTML = '';
    const sorted = [...publicFiles].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0,5);
    
    sorted.forEach(f => {
        const div = document.createElement('div');
        div.className = 'file-card glass-effect';
        const iconClass = getIconForType(f.type);
        div.innerHTML = `
            <div class="file-icon-wrap" style="height:40px; width:40px; font-size:1.5rem; margin-bottom:0;"><i class="fa-solid ${iconClass}"></i></div>
            <div class="file-name" style="margin-left: 1rem; margin-bottom:0; flex-grow:1;">${f.name}</div>
            <div class="file-meta" style="width:200px;">
                <span>${new Date(f.date).toLocaleDateString()}</span>
                <span>${formatBytes(f.size)}</span>
            </div>
        `;
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.padding = '0.8rem 1rem';
        div.style.marginBottom = '0.5rem';
        
        recentList.appendChild(div);
    });
}

function updateStorageWidget() {
    const files = getFiles();
    const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
    const maxStorage = 15 * 1024 * 1024 * 1024; // 15 GB
    const percentage = Math.min((totalBytes / maxStorage) * 100, 100).toFixed(1);

    document.getElementById('storage-percentage-text').textContent = `${percentage}% used`;
    document.getElementById('storage-progress').style.width = `${percentage}%`;
    document.getElementById('storage-subtext').textContent = `${formatBytes(totalBytes)} of 15 GB used`;
}

// ================= PRIVATE VAULT =================
// Redirects are handled in navigation.

// modal closing
document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
        btn.closest('.modal').classList.remove('show');
    });
});

// ================= TOASTS =================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}" style="color:${type==='success'?'var(--accent-green)':'var(--primary)'}"></i> <span>${message}</span>`;
    if(type === 'error') toast.style.borderLeftColor = 'var(--accent-red)';
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ================= CONTEXT MENU =================
function showContextMenu(x, y, file) {
    let menu = document.getElementById('custom-context-menu');
    if (!menu) {
        menu = document.createElement('div');
        menu.id = 'custom-context-menu';
        menu.className = 'context-menu';
        document.body.appendChild(menu);
        
        document.addEventListener('click', () => {
            menu.style.display = 'none';
        });
    }

    menu.innerHTML = `
        <div class="context-menu-item" data-action="download"><i class="fa-solid fa-download"></i> Download</div>
        <div class="context-menu-item" data-action="rename"><i class="fa-solid fa-pen"></i> Rename</div>
        <div class="context-menu-item" data-action="share"><i class="fa-solid fa-share-nodes"></i> Share</div>
        <div class="context-menu-item" data-action="toggle-fav"><i class="fa-solid fa-star"></i> ${file.favorite ? 'Unfavorite' : 'Favorite'}</div>
        <hr style="margin: 4px 0; border: 0; border-top: 1px solid var(--border-color);">
        <div class="context-menu-item" data-action="delete" style="color: var(--accent-red);"><i class="fa-solid fa-trash"></i> Delete</div>
    `;

    // keep within viewport bounds
    const maxW = window.innerWidth - 180;
    const maxH = window.innerHeight - 250;
    const posX = x > maxW ? maxW : x;
    const posY = y > maxH ? maxH : y;
    
    menu.style.left = `${posX}px`;
    menu.style.top = `${posY}px`;
    menu.style.display = 'flex';

    menu.querySelectorAll('.context-menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            handleFileAction(item.dataset.action, file);
            menu.style.display = 'none';
        });
    });
}

function handleFileAction(action, file) {
    const allFiles = getFiles();
    const index = allFiles.findIndex(f => f.id === file.id);
    if(index === -1) return;

    if (action === 'delete') {
        allFiles.splice(index, 1);
        saveFiles(allFiles);
        showToast('File deleted', 'success');
        refreshFilesUI();
    } else if (action === 'rename') {
        const newName = prompt('Enter new name:', file.name);
        if(newName && newName.trim() !== '') {
            allFiles[index].name = newName;
            saveFiles(allFiles);
            refreshFilesUI();
        }
    } else if (action === 'share') {
        document.getElementById('share-modal').classList.add('show');
        document.getElementById('share-link-input').value = 'https://cloudflow.io/share/' + file.id;
    } else if (action === 'toggle-fav') {
        allFiles[index].favorite = !allFiles[index].favorite;
        saveFiles(allFiles);
        refreshFilesUI();
        showToast(allFiles[index].favorite ? 'Added to favorites' : 'Removed from favorites', 'success');
    } else if (action === 'download') {
        if (file.data) {
            showToast('Download started...', 'info');
            const a = document.createElement('a');
            a.href = file.data;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } else {
            showToast('This dummy file has no downloadable content.', 'error');
        }
    }
}

document.getElementById('copy-link-btn')?.addEventListener('click', () => {
    const input = document.getElementById('share-link-input');
    input.select();
    document.execCommand('copy');
    showToast('Link copied to clipboard', 'success');
    document.getElementById('share-modal').classList.remove('show');
});

// View Toggle
document.getElementById('btn-grid-view')?.addEventListener('click', (e) => {
    e.target.closest('.files-actions').querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
    e.target.closest('.icon-btn').classList.add('active');
    document.getElementById('main-files-container').classList.add('grid-view');
    document.getElementById('main-files-container').classList.remove('list-view');
});

document.getElementById('btn-list-view')?.addEventListener('click', (e) => {
    e.target.closest('.files-actions').querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
    e.target.closest('.icon-btn').classList.add('active');
    document.getElementById('main-files-container').classList.remove('grid-view');
    document.getElementById('main-files-container').classList.add('list-view');
});

// Analytics
let storageChart = null;
function renderAnalytics() {
    const files = getFiles();
    const types = {'image':0, 'video':0, 'audio':0, 'document':0, 'other':0};
    files.forEach(f => {
        if(types[f.type]!==undefined) types[f.type] += f.size;
        else types['other'] += f.size;
    });

    const ctx = document.getElementById('storage-chart').getContext('2d');
    if(storageChart) storageChart.destroy();
    
    storageChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Images', 'Videos', 'Music', 'Documents', 'Other'],
            datasets: [{
                data: [types.image, types.video, types.audio, types.document, types.other],
                backgroundColor: [
                    '#8b5cf6', '#ef4444', '#f59e0b', '#3b82f6', '#94a3b8'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    const list = document.getElementById('analytics-list');
    list.innerHTML = `
        <li style="margin-bottom:0.5rem;"><span style="display:inline-block;width:12px;height:12px;background:#8b5cf6;border-radius:50%;margin-right:8px;"></span> Images: ${formatBytes(types.image)}</li>
        <li style="margin-bottom:0.5rem;"><span style="display:inline-block;width:12px;height:12px;background:#ef4444;border-radius:50%;margin-right:8px;"></span> Videos: ${formatBytes(types.video)}</li>
        <li style="margin-bottom:0.5rem;"><span style="display:inline-block;width:12px;height:12px;background:#f59e0b;border-radius:50%;margin-right:8px;"></span> Music: ${formatBytes(types.audio)}</li>
        <li style="margin-bottom:0.5rem;"><span style="display:inline-block;width:12px;height:12px;background:#3b82f6;border-radius:50%;margin-right:8px;"></span> Documents: ${formatBytes(types.document)}</li>
    `;
}

function setupUiEvents() {
    // Real-time search
    document.getElementById('search-input').addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        
        // Find visible file cards and filter
        const cards = document.querySelectorAll('.file-card');
        cards.forEach(card => {
            const nameEl = card.querySelector('.file-name');
            if(nameEl) {
                const name = nameEl.textContent.toLowerCase();
                if(name.includes(query)) {
                    card.style.display = card.style.display === 'none' ? 'flex' : card.style.display;
                    if(document.getElementById('main-files-container') && document.getElementById('main-files-container').classList.contains('grid-view')) {
                         card.style.display = 'block'; // Or original display
                    }
                } else {
                    card.style.display = 'none';
                }
            }
        });
    });

    window.addEventListener('offline', () => {
        document.getElementById('offline-badge').style.display = 'flex';
    });
    window.addEventListener('online', () => {
        document.getElementById('offline-badge').style.display = 'none';
    });
    if(!navigator.onLine) document.getElementById('offline-badge').style.display = 'flex';

    // Analytics resize trigger
    window.addEventListener('resize', () => {
        if(document.getElementById('view-analytics').classList.contains('active') && storageChart) {
            storageChart.resize();
        }
    });
}
