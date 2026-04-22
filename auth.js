document.addEventListener('DOMContentLoaded', () => {
    // If not on an HTML page, default to finding it in the URL
    let path = window.location.pathname.split('/').pop().toLowerCase();
    if (!path) path = 'index.html';

    const getUsers = () => JSON.parse(localStorage.getItem('cloudflow-users')) || [];
    const saveUsers = (users) => localStorage.setItem('cloudflow-users', JSON.stringify(users));

    // Toast UI matching the app's style
    const showMessage = (msg, type='info') => {
        let container = document.getElementById('toast-container');
        if(!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            // Simple styles to ensure it shows if CSS is missing
            container.style.position = 'fixed';
            container.style.top = '20px';
            container.style.right = '20px';
            container.style.zIndex = '9999';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.style.background = 'var(--glass-bg)';
        toast.style.backdropFilter = 'blur(10px)';
        toast.style.border = '1px solid var(--border-color)';
        toast.style.padding = '1rem 1.5rem';
        toast.style.borderRadius = '12px';
        toast.style.marginBottom = '10px';
        toast.style.color = 'var(--text)';
        toast.style.boxShadow = '0 8px 32px rgba(0,0,0,0.2)';
        toast.style.display = 'flex';
        toast.style.alignItems = 'center';
        toast.style.gap = '0.8rem';
        
        const color = type === 'success' ? 'var(--accent-green, #10b981)' : (type === 'error' ? 'var(--accent-red, #ef4444)' : 'var(--primary, #3b82f6)');
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
        
        toast.innerHTML = `<i class="fa-solid ${icon}" style="color:${color}; font-size: 1.2rem;"></i> <span>${msg}</span>`;
        if(type === 'error') toast.style.borderLeft = `4px solid ${color}`;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    if (path.includes('login') && !path.includes('vault')) {
        const form = document.getElementById('login-form');
        if(form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const u = document.getElementById('username').value;
                const p = document.getElementById('password').value;
                const users = getUsers();
                const user = users.find(x => x.username === u && x.password === p);
                if (user) {
                    sessionStorage.setItem('cloudflow-user', u);
                    showMessage('Login successful', 'success');
                    setTimeout(() => window.location.href = 'index.html', 800);
                } else {
                    showMessage('Invalid username or password', 'error');
                }
            });
        }
    }

    if (path.includes('signup') && !path.includes('vault')) {
        const form = document.getElementById('signup-form');
        if(form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const u = document.getElementById('username').value;
                const p = document.getElementById('password').value;
                const sq = document.getElementById('security-question').value;
                const sa = document.getElementById('security-answer').value;
                
                const users = getUsers();
                if (users.find(x => x.username === u)) {
                    showMessage('Username already exists', 'error');
                    return;
                }
                users.push({username: u, password: p, question: sq, answer: sa});
                saveUsers(users);
                showMessage('Account created successfully!', 'success');
                setTimeout(() => window.location.href = 'login.html', 1500);
            });
        }
    }

    if (path.includes('forgetpass') && !path.includes('vault')) {
        const checkBtn = document.getElementById('check-user-btn');
        const resetForm = document.getElementById('reset-form');
        let currentUser = null;

        if(checkBtn) {
            checkBtn.addEventListener('click', () => {
                const u = document.getElementById('username').value;
                if(!u) {
                    showMessage('Please enter username', 'error');
                    return;
                }
                const users = getUsers();
                currentUser = users.find(x => x.username === u);
                if(currentUser) {
                    document.getElementById('question-display').textContent = currentUser.question;
                    document.getElementById('security-section').style.display = 'block';
                    document.getElementById('username').disabled = true;
                    checkBtn.style.display = 'none';
                    document.getElementById('submit-reset-btn').style.display = 'flex';
                } else {
                    showMessage('User not found', 'error');
                }
            });
        }

        if(resetForm) {
            resetForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if(!currentUser) return;
                const ans = document.getElementById('security-answer').value;
                const np = document.getElementById('new-password').value;
                if(ans === currentUser.answer) {
                    const users = getUsers();
                    const idx = users.findIndex(x => x.username === currentUser.username);
                    users[idx].password = np;
                    saveUsers(users);
                    showMessage('Password reset successfully!', 'success');
                    setTimeout(() => window.location.href = 'login.html', 1500);
                } else {
                    showMessage('Incorrect security answer', 'error');
                }
            });
        }
    }

    if (path.includes('vaultsignup')) {
        const form = document.getElementById('vault-signup-form');
        if(form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const p = document.getElementById('vault-password').value;
                
                if (p.length < 4) {
                    showMessage('Password must be at least 4 chars', 'error');
                    return;
                }
                
                localStorage.setItem('vault-secret', p);
                sessionStorage.setItem('vault-unlocked', 'true');
                showMessage('Vault password set!', 'success');
                setTimeout(() => window.location.href = 'index.html', 1500);
            });
        }
    }

    if (path.includes('vaultlogin')) {
        const form = document.getElementById('vault-login-form');
        if(form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const p = document.getElementById('vault-password').value;
                const storedPass = localStorage.getItem('vault-secret');
                
                if (p === storedPass) {
                    sessionStorage.setItem('vault-unlocked', 'true');
                    window.location.href = 'index.html';
                } else {
                    showMessage('Incorrect vault password', 'error');
                }
            });
        }
    }

    if (path.includes('vaultforgetpass')) {
        const form = document.getElementById('vault-reset-form');
        if(form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const u = sessionStorage.getItem('cloudflow-user');
                const mainPass = document.getElementById('main-password').value;
                const newVaultPass = document.getElementById('new-vault-password').value;
                
                if(!u) {
                     showMessage('Not logged in. Please login first.', 'error');
                     return;
                }
                
                const users = getUsers();
                const user = users.find(x => x.username === u && x.password === mainPass);
                
                if (user) {
                    if (newVaultPass.length < 4) {
                        showMessage('New Vault password must be at least 4 chars', 'error');
                        return;
                    }
                    localStorage.setItem('vault-secret', newVaultPass);
                    sessionStorage.setItem('vault-unlocked', 'true');
                    showMessage('Vault password reset successfully!', 'success');
                    setTimeout(() => window.location.href = 'index.html', 1500);
                } else {
                    showMessage('Incorrect main account password', 'error');
                }
            });
        }
    }
});
