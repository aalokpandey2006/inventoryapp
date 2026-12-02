// ===========================
// FIREBASE CONFIGURATION
// ===========================
const firebaseConfig = {
    apiKey: "AIzaSyAwq2CmeWz3dyQhsKQ6dmDldqOKWaRUBQ0",
    authDomain: "inventoryapp-395f6.firebaseapp.com",
    projectId: "inventoryapp-395f6",
    storageBucket: "inventoryapp-395f6.firebasestorage.app",
    messagingSenderId: "699684934125",
    appId: "1:699684934125:web:88c1463979739fd57f17e4",
    measurementId: "G-PSC8MSEHFL"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ===========================
// CONSTANTS
// ===========================
const WAREHOUSE_CATEGORIES = [
    { id: 'floor_cleaner',          name: 'Floor Cleaner',              icon: '' },
    { id: 'bathroom_cleaner',       name: 'Bathroom Cleaner',           icon: '' },
    { id: 'dishwasher',             name: 'Dishwasher',                 icon: '' },
    { id: 'phenyl',                 name: 'Phenyl',                     icon: '' },
    { id: 'glass_cleaner',          name: 'Glass Cleaner',              icon: '' },
    { id: 'handwash',               name: 'Handwash',                   icon: '' },
];

const DEFAULT_WAREHOUSE_DOC = {
    rawMaterialsOrdered:     0,
    rawMaterialsInInventory: 0,
    productionRatePerDay:    0,
    estimatedClearanceDate:  null,
    stockRemaining:  0,
    minimumStock:    10,
    outForDelivery:  0,
    lastBatchDate:   null,
    lastUpdated:     null,
    lastUpdatedBy:   '',
};

// ===========================
// MAIN APP
// ===========================
document.addEventListener('DOMContentLoaded', () => {

    // ----- AUTH CHECK & SPA ROUTING -----
    let currentUser = localStorage.getItem('currentUser');
    
    window.showLogin = function() {
        document.getElementById('register-section').style.display = 'none';
        document.getElementById('login-section').style.display = 'block';
    };
    window.showRegister = function() {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('register-section').style.display = 'block';
    };
    
    window.togglePasswordVisibility = function(id, btn) {
        const input = document.getElementById(id);
        if (!input) return;
        if (input.type === 'password') {
            input.type = 'text';
            btn.textContent = 'Hide';
        } else {
            input.type = 'password';
            btn.textContent = 'Show';
        }
    };

    window.receivesNotifications = true;
    window.isSuperAdmin = false;

    async function loadDesignSettings() {
        try {
            const doc = await db.collection('settings').doc('design').get();
            const editor = document.getElementById('designEditor');
            if (!editor) return;
            if (doc.exists && doc.data().content) {
                editor.value = doc.data().content;
            } else {
                const res = await fetch('DESIGN.md');
                if (res.ok) editor.value = await res.text();
            }
        } catch (e) { console.error("Error loading design", e); }
    }

    async function checkUserRole() {
        try {
            const userDoc = await db.collection('users').doc(currentUser.toLowerCase()).get();
            if (userDoc.exists) {
                const userData = userDoc.data();
                window.receivesNotifications = userData.receivesNotifications !== false;
                window.isSuperAdmin = userData.role === 'super_admin';
                window.isAdmin = userData.role === 'admin';
                
                const navLabel = document.getElementById('nav-admin-label');
                const sectionTitle = document.getElementById('admin-section-title');
                const sectionSubtitle = document.getElementById('admin-section-subtitle');

                const navWarehouse = document.getElementById('nav-warehouse');
                const stockStrip = document.getElementById('stockStrip');
                const navDesign = document.getElementById('nav-design');
                const navTasks = document.getElementById('nav-tasks');
                const navWages = document.getElementById('nav-wages');
                const navMemberPayments = document.getElementById('nav-member-payments');
                const sidebarCreateTaskBtn = document.getElementById('sidebarCreateTaskBtn');

                if (window.isSuperAdmin || window.isAdmin) {
                    if (navLabel) navLabel.textContent = window.isSuperAdmin ? 'Admin Panel' : 'Users';
                    if (sectionTitle) sectionTitle.innerHTML = window.isSuperAdmin ? 'Admin Panel' : 'User Directory';
                    if (sectionSubtitle) sectionSubtitle.textContent = window.isSuperAdmin ? 'Manage system users, adjust access roles, and route notifications.' : 'View registered users and their access roles.';
                    if (typeof SECTION_LABELS !== 'undefined') SECTION_LABELS.admin = window.isSuperAdmin ? 'Admin Panel' : 'Users';
                    
                    if (navWarehouse) navWarehouse.style.display = 'flex';
                    if (stockStrip) stockStrip.style.display = 'flex';
                    if (navDesign) navDesign.style.display = 'flex';
                    if (navTasks) navTasks.style.display = 'flex';
                    if (navWages) navWages.style.display = 'flex';
                    if (navMemberPayments) navMemberPayments.style.display = 'flex';
                    
                    // Specific restrictions for regular Admin vs Super Admin
                    const trackerLogHoursBtn = document.getElementById('trackerLogHoursBtn');
                    const addDateRowBtn = document.getElementById('addDateRowBtn');
                    const addMemberBtn = document.getElementById('addMemberBtn');
                    const designEditor = document.getElementById('designEditor');
                    const saveDesignBtn = document.getElementById('saveDesignBtn');
                    
                    if (trackerLogHoursBtn) trackerLogHoursBtn.style.display = window.isSuperAdmin ? 'block' : 'none';
                    if (addDateRowBtn) addDateRowBtn.style.display = window.isSuperAdmin ? 'inline-block' : 'none';
                    if (addMemberBtn) addMemberBtn.style.display = window.isSuperAdmin ? 'inline-block' : 'none';
                    if (designEditor) designEditor.disabled = !window.isSuperAdmin;
                    if (saveDesignBtn) saveDesignBtn.style.display = window.isSuperAdmin ? 'block' : 'none';

                    loadDesignSettings();
                } else {
                    if (navLabel) navLabel.textContent = 'Users';
                    if (sectionTitle) sectionTitle.innerHTML = 'User Directory';
                    if (sectionSubtitle) sectionSubtitle.textContent = 'View registered users and their access roles.';
                    if (typeof SECTION_LABELS !== 'undefined') SECTION_LABELS.admin = 'Users';
                    
                    if (navWarehouse) navWarehouse.style.display = 'none';
                    if (stockStrip) stockStrip.style.display = 'flex';
                    if (navDesign) navDesign.style.display = 'none';
                    if (navTasks) navTasks.style.display = 'flex';
                    if (navWages) navWages.style.display = 'none';
                    if (navMemberPayments) navMemberPayments.style.display = 'none';
                    if (sidebarCreateTaskBtn) sidebarCreateTaskBtn.style.display = 'none';

                    // Safeguard: Redirect if the current nav tab is restricted
                    const activeNavItem = document.querySelector('.nav-item.active');
                    if (activeNavItem) {
                        const activeSection = activeNavItem.dataset.section;
                        if (activeSection === 'warehouse' || activeSection === 'design' || activeSection === 'wages' || activeSection === 'member-payments') {
                            navItems.forEach(n => n.classList.remove('active'));
                            pageSections.forEach(s => s.classList.remove('active'));
                            
                            const tasksNav = document.getElementById('nav-tasks');
                            const tasksSection = document.getElementById('tasks-section');
                            if (tasksNav) tasksNav.classList.add('active');
                            if (tasksSection) tasksSection.classList.add('active');
                            if (headerSectionLabel) headerSectionLabel.textContent = SECTION_LABELS.tasks || 'Overview';
                        }
                    }
                }

                if (typeof updateMemberPaymentsAccessUI === 'function') updateMemberPaymentsAccessUI();
                if (typeof renderWagesTable === 'function') renderWagesTable();
                if (typeof renderMemberPaymentsSection === 'function') renderMemberPaymentsSection();

                const profileAvatar = document.getElementById('profileAvatar');
                if (profileAvatar && currentUser) {
                    profileAvatar.textContent = currentUser.trim().substring(0, 2).toUpperCase();
                }
                const profileUserRole = document.getElementById('profileUserRole');
                if (profileUserRole) {
                    profileUserRole.textContent = window.isSuperAdmin ? 'Super Admin' : (window.isAdmin ? 'Admin' : 'Operations Manager');
                }

                initAdminPanel();
            }
        } catch (err) {
            console.error('Error fetching user role:', err);
            initAdminPanel();
        }
    }

    window.checkAuth = function() {
        currentUser = localStorage.getItem('currentUser');

        if (!currentUser) {
            window.location.href = 'login.html';
        } else {
            document.getElementById('app-wrapper').style.display = 'grid';
            
            const sidebarUser = document.getElementById('sidebarUser');
            if (sidebarUser) sidebarUser.textContent = currentUser;
            
            checkUserRole();
        }
    }
    
    checkAuth();

    // ===========================
    // ADMIN PANEL USER MANAGEMENT
    // ===========================
    let usersListener = null;

    function initAdminPanel() {
        if (usersListener) return;
        const usersBody = document.getElementById('usersBody');
        if (!usersBody) return;

        const tableHeader = document.getElementById('usersTable')?.querySelector('thead tr');
        if (tableHeader) {
            if (window.isSuperAdmin) {
                tableHeader.innerHTML = `
                    <th>Username</th>
                    <th>Role</th>
                    <th>Alerts Routing</th>
                    <th>Registered At</th>
                `;
            } else {
                tableHeader.innerHTML = `
                    <th>Username</th>
                    <th>Role</th>
                    <th>Registered At</th>
                `;
            }
        }

        usersBody.innerHTML = `<tr><td colspan="${window.isSuperAdmin ? 4 : 3}" style="text-align:center;color:var(--text-secondary);">Loading users...</td></tr>`;

        usersListener = db.collection('users').orderBy('createdAt', 'desc').onSnapshot(snapshot => {
            usersBody.innerHTML = '';
            if (snapshot.empty) {
                usersBody.innerHTML = `<tr><td colspan="${window.isSuperAdmin ? 4 : 3}" style="text-align:center;color:var(--text-secondary);">No registered users found.</td></tr>`;
                return;
            }

            snapshot.forEach(doc => {
                const user = doc.data();
                const uId = doc.id;
                const isSelf = uId === currentUser.toLowerCase();

                const dateStr = user.createdAt
                    ? (user.createdAt.toDate ? user.createdAt.toDate() : new Date(user.createdAt)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                    : 'N/A';

                const tr = document.createElement('tr');

                if (window.isSuperAdmin) {
                    const roleSelectHtml = `
                        <select class="priority-badge ${user.role === 'super_admin' ? 'priority-high' : (user.role === 'admin' ? 'priority-medium' : 'priority-low')}" 
                                onchange="updateUserRole('${uId}', this.value)"
                                ${isSelf ? 'disabled' : ''}
                                style="cursor:${isSelf ? 'not-allowed' : 'pointer'};border:1px solid rgba(255,255,255,0.1);outline:none;border-radius:4px;padding:0.25rem 0.5rem;font-family:inherit;">
                            <option value="user" ${user.role !== 'super_admin' && user.role !== 'admin' ? 'selected' : ''}>User</option>
                            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                            <option value="super_admin" ${user.role === 'super_admin' ? 'selected' : ''}>Super Admin</option>
                        </select>
                    `;

                    const notifEnabled = user.receivesNotifications !== false;
                    const notifSelectHtml = `
                        <select class="priority-badge ${notifEnabled ? 'priority-medium' : 'priority-low'}" 
                                onchange="updateUserNotif('${uId}', this.value === 'true')"
                                style="cursor:pointer;border:1px solid rgba(255,255,255,0.1);outline:none;border-radius:4px;padding:0.25rem 0.5rem;font-family:inherit;">
                            <option value="true" ${notifEnabled ? 'selected' : ''}>Receive Alerts</option>
                            <option value="false" ${!notifEnabled ? 'selected' : ''}>Muted</option>
                        </select>
                    `;

                    tr.innerHTML = `
                        <td data-label="Username" style="font-weight:600;color:var(--text-primary);">${user.username} ${isSelf ? ' <span style="font-size:0.75rem;opacity:0.65;font-weight:normal;">(You)</span>' : ''}</td>
                        <td data-label="Role">${roleSelectHtml}</td>
                        <td data-label="Alerts">${notifSelectHtml}</td>
                        <td data-label="Registered">${dateStr}</td>
                    `;
                } else {
                    let roleBadgeStr = `<span class="priority-badge priority-low">User</span>`;
                    if (user.role === 'super_admin') roleBadgeStr = `<span class="priority-badge priority-high">Super Admin</span>`;
                    else if (user.role === 'admin') roleBadgeStr = `<span class="priority-badge priority-medium">Admin</span>`;
                    const roleBadge = roleBadgeStr;

                    tr.innerHTML = `
                        <td data-label="Username" style="font-weight:600;color:var(--text-primary);">${user.username} ${isSelf ? ' <span style="font-size:0.75rem;opacity:0.65;font-weight:normal;">(You)</span>' : ''}</td>
                        <td data-label="Role">${roleBadge}</td>
                        <td data-label="Registered">${dateStr}</td>
                    `;
                }

                usersBody.appendChild(tr);
            });
        }, err => {
            console.error('Users snapshot error:', err);
            usersBody.innerHTML = `<tr><td colspan="${window.isSuperAdmin ? 4 : 3}" style="text-align:center;color:var(--danger-color);">Error loading users. Access Denied.</td></tr>`;
        });
    }

    window.updateUserRole = async (userId, newRole) => {
        try {
            // Security verification: Check Firestore directly for active user role
            const activeUserDoc = await db.collection('users').doc(currentUser.toLowerCase()).get();
            if (!activeUserDoc.exists || activeUserDoc.data().role !== 'super_admin') {
                showToast('Unauthorized', 'Only Super Admins can modify roles.', 'danger');
                return;
            }

            if (userId === currentUser.toLowerCase()) {
                showToast('Action Denied', 'You cannot modify your own role.', 'danger');
                return;
            }
            
            await db.collection('users').doc(userId).update({ role: newRole });
            showToast('Role Updated', `User role updated to ${newRole}. Reloading...`, 'success');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch (err) {
            console.error('Role update error:', err);
            showToast('Update Failed', 'Failed to update user role.', 'danger');
        }
    };

    window.updateUserNotif = async (userId, receivesNotif) => {
        try {
            // Security verification: Check Firestore directly for active user role
            const activeUserDoc = await db.collection('users').doc(currentUser.toLowerCase()).get();
            if (!activeUserDoc.exists || activeUserDoc.data().role !== 'super_admin') {
                showToast('Unauthorized', 'Only Super Admins can update notification routing.', 'danger');
                return;
            }

            await db.collection('users').doc(userId).update({ receivesNotifications: receivesNotif });
            showToast('Alerts Updated', `Alert setting updated.`, 'success');
        } catch (err) {
            console.error('Alert config update error:', err);
            showToast('Update Failed', 'Failed to update alert routing.', 'danger');
        }
    };

    // ===========================
    // NOTIFICATION BELL SYSTEM
    // ===========================
    const notifStore = [];
    let unreadCount  = 0;

    function addNotification(type, title, message) {
        if (window.receivesNotifications === false) return;
        notifStore.unshift({ id: Date.now(), type, title, message, time: new Date(), read: false });
        unreadCount++;
        updateBellBadge();
        showToast(title, message, type);
    }

    function updateBellBadge() {
        const badge = document.getElementById('notifBadge');
        if (!badge) return;
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }

    function renderNotifPanel() {
        const list = document.getElementById('notifList');
        if (!list) return;
        list.innerHTML = '';
        if (notifStore.length === 0) {
            list.innerHTML = '<div class="notif-empty">No alerts yet</div>';
            return;
        }

        notifStore.forEach(n => {
            const timeStr = n.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const item = document.createElement('div');
            item.className = `notif-item notif-type-${n.type}`;
            item.innerHTML = `
                <div class="notif-item-header">
                    <span class="notif-item-title">${n.title}</span>
                    <span class="notif-item-time">${timeStr}</span>
                </div>
                <div class="notif-item-body">${n.message}</div>
            `;
            list.appendChild(item);
        });
    }

    window.toggleNotifPanel = function() {
        const panel = document.getElementById('notifPanel');
        if (!panel) return;
        const isOpen = panel.classList.toggle('open');
        if (isOpen) {
            notifStore.forEach(n => { n.read = true; });
            unreadCount = 0;
            updateBellBadge();
            renderNotifPanel();
        }
    };

    window.clearAllNotifications = function() {
        notifStore.length = 0;
        unreadCount = 0;
        updateBellBadge();
        renderNotifPanel();
    };

    document.addEventListener('click', (e) => {
        const panel = document.getElementById('notifPanel');
        const bell  = document.getElementById('notifBellBtn');
        if (panel && panel.classList.contains('open') &&
            !panel.contains(e.target) && e.target !== bell && !bell?.contains(e.target)) {
            panel.classList.remove('open');
        }
    });

    // ----- LOGOUT -----
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            checkAuth();
        });
    }

    // ===========================
    // SIDEBAR LOGIC
    // ===========================
    const hamburgerBtn     = document.getElementById('hamburgerBtn');
    const sidebar          = document.getElementById('sidebar');
    const sidebarOverlay   = document.getElementById('sidebarOverlay');
    const appWrapper       = document.getElementById('app-wrapper');
    const sidebarCollapseBtn = document.getElementById('sidebarCollapseBtn');

    function setSidebarState(isOpen) {
        if (!sidebar) return;
        sidebar.classList.toggle('open', isOpen);
        if (sidebarOverlay) {
            sidebarOverlay.classList.toggle('active', isOpen);
        }
        if (sidebarCollapseBtn) {
            sidebarCollapseBtn.innerHTML = isOpen ? '&#8249;' : '&#8250;';
            sidebarCollapseBtn.title = isOpen ? 'Close sidebar' : 'Open sidebar';
        }
        if (hamburgerBtn) {
            hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
        }
        document.body.style.overflow = (isOpen && window.innerWidth < 768) ? 'hidden' : '';
    }

    function toggleSidebar() {
        if (!sidebar) return;
        const isOpen = !sidebar.classList.contains('open');
        setSidebarState(isOpen);
    }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', toggleSidebar);
    if (sidebarCollapseBtn) sidebarCollapseBtn.addEventListener('click', toggleSidebar);
    
    function closeSidebar() {
        setSidebarState(false);
    }

    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);


    // ===========================
    // SECTION SWITCHING
    // ===========================
    const navItems            = document.querySelectorAll('.nav-item');
    const pageSections        = document.querySelectorAll('.page-section');
    const headerSectionLabel  = document.getElementById('headerSectionLabel');

    const SECTION_LABELS = {
        delivery:  'Tasks',
        warehouse: 'Reports',
        admin:     'Team',
        design:    'Design System',
        tasks:     'Overview',
        wages:     'Payroll',
        'member-payments': 'Member Payments'
    };

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.section;

            navItems.forEach(n => n.classList.remove('active'));
            pageSections.forEach(s => s.classList.remove('active'));

            item.classList.add('active');
            const targetSection = document.getElementById(target + '-section');
            if (targetSection) targetSection.classList.add('active');

            if (headerSectionLabel) headerSectionLabel.textContent = SECTION_LABELS[target] || '';

            const mainHeader = document.querySelector('.main-header');
            if (mainHeader) {
                mainHeader.style.display = (target === 'tasks') ? 'none' : 'flex';
            }

            // User explicitly requested: "the side panel must be open the user must close it"
            // So we do not automatically close the sidebar on navigation.
        });
    });

    // ===========================
    // TOAST NOTIFICATION SYSTEM
    // ===========================
    function showToast(title, msg, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-body">
                <div class="toast-title">${title}</div>
                <div class="toast-msg">${msg}</div>
            </div>
        `;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease forwards';
            setTimeout(() => { if (toast.parentNode) toast.remove(); }, 300);
        }, 6000);
    }

    // ===========================
    // WAREHOUSE CONTROLLER & ALERTS
    // ===========================
    let warehouseData = {};
    const notifCheckedOnce = new Set();

    db.collection('warehouse').onSnapshot(snapshot => {
        snapshot.forEach(doc => {
            warehouseData[doc.id] = doc.data();
        });
        renderWarehouseGrid();
        checkWarehouseAlerts();
    });

    function getCategoryId(catName) {
        const match = WAREHOUSE_CATEGORIES.find(c => c.name === catName);
        return match ? match.id : null;
    }

    function checkWarehouseAlerts() {
        WAREHOUSE_CATEGORIES.forEach(cat => {
            const data = warehouseData[cat.id];
            if (!data) return;

            if (data.stockRemaining <= data.minimumStock) {
                if (!notifCheckedOnce.has(cat.id)) {
                    addNotification('warn', 'Low Stock Warning', `${cat.name} is down to ${data.stockRemaining} units! (Threshold: ${data.minimumStock})`);
                    notifCheckedOnce.add(cat.id);
                }
            }
        });
    }

    // ===========================
    // INVENTORY LIST CONTROLLER
    // ===========================
    let inventory = [];
    const addRowBtn = document.getElementById('addRowBtn');
    const addModal = document.getElementById('addModal');
    const closeBtn = document.querySelector('.close-btn');
    const addItemForm = document.getElementById('addItemForm');
    const inventoryBody = document.getElementById('inventoryBody');

    if (addRowBtn && addModal) {
        addRowBtn.addEventListener('click', () => { addModal.style.display = 'flex'; });
    }
    if (closeBtn && addModal) {
        closeBtn.addEventListener('click', () => { addModal.style.display = 'none'; });
    }
    window.addEventListener('click', e => {
        if (e.target === addModal) addModal.style.display = 'none';
    });

    db.collection('inventory').orderBy('order').onSnapshot(snapshot => {
        inventory = [];
        snapshot.forEach(doc => {
            inventory.push({ id: doc.id, ...doc.data() });
        });
        renderTable();
        updateStockStrip();
    });

    function updateStockStrip() {
        const indicators = document.getElementById('stripIndicators');
        if (!indicators) return;
        indicators.innerHTML = '';

        WAREHOUSE_CATEGORIES.forEach(cat => {
            const data = warehouseData[cat.id];
            const stock = data ? data.stockRemaining : 0;
            const minStock = data ? data.minimumStock : 10;
            const isLow = stock <= minStock;

            const div = document.createElement('div');
            div.className = `indicator-item ${isLow ? 'low-stock' : ''}`;
            div.innerHTML = `
                <span class="indicator-dot ${isLow ? 'low' : 'good'}"></span>
                <span class="indicator-name">${cat.name}:</span>
                <span class="indicator-val">${stock} units</span>
            `;
            indicators.appendChild(div);
        });
    }

    async function resizeImage(file, maxSide) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = event => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    if (width > height) {
                        if (width > maxSide) {
                            height *= maxSide / width;
                            width = maxSide;
                        }
                    } else {
                        if (height > maxSide) {
                            width *= maxSide / height;
                            height = maxSide;
                        }
                    }
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.7));
                };
            };
            reader.onerror = error => reject(error);
        });
    }

    if (addItemForm) {
        let keepModalOpen = false;
        
        const saveAndAddAnotherBtn = document.getElementById('saveAndAddAnotherBtn');
        if (saveAndAddAnotherBtn) {
            saveAndAddAnotherBtn.addEventListener('click', () => {
                keepModalOpen = true;
                if (addItemForm.reportValidity()) {
                    addItemForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                }
            });
        }

        addItemForm.addEventListener('submit', async e => {
            e.preventDefault();
            const submitBtn = addItemForm.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Adding Task...';
            submitBtn.disabled = true;
            if (saveAndAddAnotherBtn) saveAndAddAnotherBtn.disabled = true;

            const category = document.getElementById('category').value;
            const productName = document.getElementById('productName').value;
            const clientName = document.getElementById('clientName').value;
            const broughtBy = document.getElementById('broughtBy').value;
            const purchaser = document.getElementById('purchaser').value;
            const assignedDelivery = document.getElementById('assignedDelivery').value;
            const priority        = document.getElementById('priority').value;
            const imageUpload     = document.getElementById('imageUpload');

            let imageBase64 = null;
            if (imageUpload.files && imageUpload.files[0]) {
                imageBase64 = await resizeImage(imageUpload.files[0], 400);
            }

            const order = inventory.length > 0 ? inventory[inventory.length - 1].order + 100 : 100;

            const newItem = {
                category, productName, purchaser, quantity: parseFloat(document.getElementById('quantity').value) || 0,
                clientName, broughtBy, assignedDelivery, priority,
                status: 'Undelivered',
                addedBy: currentUser,
                image: imageBase64,
                order,
                createdAt: Date.now(),
            };

            try {
                await db.collection('inventory').add(newItem);
                const catId = getCategoryId(category);
                if (catId) {
                    const qty = parseFloat(document.getElementById('quantity').value) || 0;
                    await db.collection('warehouse').doc(catId).update({
                        outForDelivery: firebase.firestore.FieldValue.increment(qty),
                        lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                        lastUpdatedBy: currentUser
                    });
                }

                if (!keepModalOpen) {
                    addModal.style.display = 'none';
                }
                
                // Reset fields but keep category and some other potentially recurring fields if desired. 
                // For now, full reset as requested by 'Add Another' pattern, except maybe priority.
                const lastCategory = document.getElementById('category').value;
                const lastAssigned = document.getElementById('assignedDelivery').value;
                addItemForm.reset();
                if (keepModalOpen) {
                    document.getElementById('category').value = lastCategory;
                    document.getElementById('assignedDelivery').value = lastAssigned;
                }
                
                showToast('Task Added', `Added delivery task for ${productName}.`, 'success');
            } catch (err) {
                console.error(err);
                showToast('Error', 'Failed to add task.', 'danger');
            } finally {
                submitBtn.textContent = 'Add New Task';
                submitBtn.disabled = false;
                if (saveAndAddAnotherBtn) saveAndAddAnotherBtn.disabled = false;
                keepModalOpen = false;
            }
        });
    }

    window.markDelivered = async id => {
        try {
            const doc = await db.collection('inventory').doc(id).get();
            if (!doc.exists) return;
            const item = doc.data();
            if (item.status === 'Completed') return;

            await db.collection('inventory').doc(id).update({ status: 'Completed' });

            const catId = getCategoryId(item.category);
            if (catId) {
                const qty = parseFloat(item.quantity) || 0;
                await db.collection('warehouse').doc(catId).update({
                    stockRemaining: firebase.firestore.FieldValue.increment(-qty),
                    outForDelivery: firebase.firestore.FieldValue.increment(-qty),
                    lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                    lastUpdatedBy: currentUser
                });
                notifCheckedOnce.delete(catId);
            }
            showToast('Delivery Done', 'Warehouse stock and pipeline updated.', 'success');
        } catch (err) {
            console.error(err);
            showToast('Error', 'Failed to complete delivery.', 'danger');
        }
    };

    window.updatePriority = async (id, newPriority) => {
        await db.collection('inventory').doc(id).update({ priority: newPriority });
    };

    window.deleteItem = async id => {
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                const doc = await db.collection('inventory').doc(id).get();
                if (!doc.exists) return;
                const item = doc.data();
                
                await db.collection('inventory').doc(id).delete();

                if (item.status !== 'Completed') {
                    const catId = getCategoryId(item.category);
                    if (catId) {
                        const qty = parseFloat(item.quantity) || 0;
                        await db.collection('warehouse').doc(catId).update({
                            outForDelivery: firebase.firestore.FieldValue.increment(-qty),
                            lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                            lastUpdatedBy: currentUser
                        });
                    }
                }
                showToast('Task Deleted', 'Task removed successfully.', 'success');
            } catch (err) {
                console.error(err);
                showToast('Error', 'Failed to delete task.', 'danger');
            }
        }
    };

    window.moveUp = async id => {
        const index = inventory.findIndex(i => i.id === id);
        if (index > 0) {
            const cur = inventory[index], prev = inventory[index - 1];
            const batch = db.batch();
            batch.update(db.collection('inventory').doc(cur.id),  { order: prev.order });
            batch.update(db.collection('inventory').doc(prev.id), { order: cur.order });
            await batch.commit();
        }
    };

    window.moveDown = async id => {
        const index = inventory.findIndex(i => i.id === id);
        if (index > -1 && index < inventory.length - 1) {
            const cur = inventory[index], next = inventory[index + 1];
            const batch = db.batch();
            batch.update(db.collection('inventory').doc(cur.id),  { order: next.order });
            batch.update(db.collection('inventory').doc(next.id), { order: cur.order });
            await batch.commit();
        }
    };

    function renderTable() {
        if (!inventoryBody) return;
        inventoryBody.innerHTML = '';

        // Calculate Dishwasher Qty Out For Delivery
        const dishwashQtyEl = document.getElementById('dishwashDeliveryQty');
        if (dishwashQtyEl) {
            let totalDishwash = 0;
            inventory.forEach(item => {
                if (item.category === 'Dishwasher' && item.status !== 'Completed') {
                    totalDishwash += parseFloat(item.quantity) || 0;
                }
            });
            dishwashQtyEl.textContent = totalDishwash + ' units';
        }

        if (inventory.length === 0) {
            inventoryBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align:center;color:var(--text-secondary);padding:2rem;">
                        No items found. Click + Add New Task to get started.
                    </td>
                </tr>`;
            return;
        }

        inventory.forEach((item, index) => {
            const tr = document.createElement('tr');
            const imageHtml = item.image
                ? `<img src="${item.image}" alt="${item.productName}" style="width:100%;height:100%;object-fit:cover;">`
                : `<span class="no-image">No Img</span>`;

            tr.innerHTML = `
                <td data-label="Category">
                    <span style="background:rgba(45,212,191,0.1);color:var(--accent-color);padding:0.25rem 0.5rem;border-radius:4px;font-weight:700;font-size:0.8rem;">${item.category}</span>
                </td>
                <td data-label="Image">
                    <div class="product-image-container">${imageHtml}</div>
                </td>
                <td data-label="Product">
                    <div style="font-weight:600;color:var(--text-primary);">${item.productName}</div>
                    <div style="color:var(--accent-color);font-size:0.82rem;">${item.quantity} units</div>
                </td>
                <td data-label="Client Info">
                    <div style="font-weight:600;color:var(--text-primary);">${item.clientName || 'N/A'}</div>
                    <div style="color:var(--text-secondary);font-size:0.82rem;">By: ${item.broughtBy || 'N/A'}</div>
                </td>
                <td data-label="Delivery">
                    <div style="color:var(--text-primary);font-size:0.85rem;">From: ${item.purchaser}</div>
                    <div style="color:var(--text-secondary);font-size:0.82rem;">Delivery: ${item.assignedDelivery || 'N/A'}</div>
                </td>
                <td data-label="Priority">
                    <select
                        class="priority-badge priority-${(item.priority || 'medium').toLowerCase()}"
                        onchange="updatePriority('${item.id}', this.value)"
                        style="cursor:pointer;border:1px solid rgba(255,255,255,0.1);outline:none;"
                    >
                        <option value="Low"    ${item.priority === 'Low'    ? 'selected' : ''}>Low</option>
                        <option value="Medium" ${item.priority === 'Medium' || !item.priority ? 'selected' : ''}>Medium</option>
                        <option value="High"   ${item.priority === 'High'   ? 'selected' : ''}>High</option>
                    </select>
                </td>
                <td data-label="Status">
                    ${item.status === 'Completed'
                        ? `<div class="status-indicator status-completed"><span class="status-dot"></span>Completed</div>`
                        : `<div class="status-indicator status-undelivered"><span class="status-dot"></span>LIVE</div>`
                    }
                </td>
                <td data-label="Added By" style="color:var(--text-secondary);font-size:0.82rem;">
                    <i style="opacity:0.65">by</i> ${item.addedBy || 'System'}
                </td>
                <td data-label="Actions" style="white-space:nowrap;">
                    <button class="btn-icon" onclick="moveUp('${item.id}')"   ${index === 0 ? 'disabled' : ''}>▲</button>
                    <button class="btn-icon" onclick="moveDown('${item.id}')" ${index === inventory.length - 1 ? 'disabled' : ''}>▼</button>
                    ${item.status !== 'Completed'
                        ? `<button class="btn-success" onclick="markDelivered('${item.id}')">✓ Done</button>`
                        : ''}
                    <button class="btn-danger" onclick="deleteItem('${item.id}')">Delete</button>
                </td>
            `;
            inventoryBody.appendChild(tr);
        });
    }

    // ----- WAREHOUSE GRID RENDERER -----
    // Dark-theme friendly placeholder (simple box with icon outline)
    const placeholderImg = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect width='160' height='160' rx='8' fill='%231e2633'/%3E%3Crect x='48' y='38' width='64' height='84' rx='6' fill='none' stroke='%232dd4bf' stroke-width='2' opacity='0.4'/%3E%3Ccircle cx='80' cy='64' r='14' fill='none' stroke='%232dd4bf' stroke-width='2' opacity='0.4'/%3E%3Cpath d='M56 122 q24-30 48 0' fill='none' stroke='%232dd4bf' stroke-width='2' opacity='0.35'/%3E%3C/svg%3E`;
    const categoryMetadata = {
        'floor_cleaner': {
            img: 'floor_cleaner.jpg',
            sku: 'CHM-F102',
            subtitle: 'Industrial Grade',
            tags: ['Chemical', 'Liquid']
        },
        'bathroom_cleaner': {
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBC7Syp5Bjy482dtMHwmqzfRqlYCErJBrcacBJ7BvkGC4VfA2J1F3spM6TK7qud_mR41QXgiIheqsTSKwypr1uTtgwKbmrLCHqUzmsONCePIVCsa0tZWiirAKrDVP_0n-A0_Cz04gZ4GtpsZTPU6o9OG2nCi7JiLHsaFYtZRREg0VsImaywDylVPojLDQaOIF0h7dK9SEn3F_ZhhBhHURWP5vVzkuZZUThuUZMC1NABMMdWmWCvSAMmKYN_CeydP1PkJujYcyJ8y00K',
            sku: 'CHM-B205',
            subtitle: 'Acidic Compound',
            tags: ['Chemical', 'Acidic']
        },
        'dishwasher': {
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD0TPom27EWnQkbNv5dzF818TC_1MILillqfrW6strLRBNz3jwSQUcg8S4mmdswrSyqxNKKxG3jrC2Qq6hgZllbpk7ABaNAyNRBAhGgMA6kxDri1SkyNBmdlqFS5na95yDxtP017m5htV_3OkqOajl-LTfHR11kjrarOVjp_HNuxKH36Z3QKHAlEbhvVoB6_I6HzmKaXOgbjv9TniVTgDp_bJYgXd__UBxPyHdsP0FOww-WhSaTEIJY_0GcwSYEMkfMrtHg73_nsT3b',
            sku: 'CHM-D301',
            subtitle: 'Standard Base',
            tags: ['Chemical', 'Base']
        },
        'phenyl': {
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCUxbPevEWvsDnC2-tNBLaVRQ0M50p1Qi4dtZUZyGwmQXZ4ALFVDK5VtNf67kakb4nhp27PqMIg6EOWJyV-4O0oMJLQB7tdYitSS7_lGXFoN4PPYb6rEtG6jXrHvD601lXiwRKi-XSVA1VJpIlx87yqEEFtXfojhC_9J32Xm5M2mrp5KkyYYRDb-0Io9RhgVXTGMpHwIoAlT-8YV6u-JaGfJsLIPk1QwtNX2_RLJXeKRmPtdevEMGBwRD4CTMPQKS950NQ7QQwta2cY',
            sku: 'CHM-P5590',
            subtitle: 'Concentrated Disinfectant',
            tags: ['Chemical', 'Disinfectant']
        },
        'glass_cleaner': {
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCu-rrcZs-q5UOWYs-x5jJVSjob4f7v6cZ9pqE-D6n1DSFyNtqUw9hwGoTZofqm2OBfttJBTRJmOY0lQxintLqVI9hJr7OfOiWz76upkct0iHKpQDupT4ammugE8OgsGoNjovvqGJu7M8oWdS1hwzjEJUsuplwfOmv0qgwD2Q0dCHZYSurFUUqW5iSgGK1qvFKOD8CxXOi6lnw9dsFEp0nGflOGT12K4oDgp9r6mQiHf9G4BdmiWwPsu0KCWpJVApyjVgRczu5mtieu',
            sku: 'CHM-G442',
            subtitle: 'Ammonia Solution',
            tags: ['Chemical', 'Ammonia']
        },
        'handwash': {
            img: placeholderImg,
            sku: 'CHM-H550',
            subtitle: 'Hygiene Grade',
            tags: ['Chemical', 'Hygiene']
        }
    };

    function renderWarehouseGrid() {
        const grid = document.getElementById('warehouseGrid');
        if (!grid) return;
        grid.innerHTML = '';
        
        // Remove old CSS grid logic to rely entirely on flex/grid from CSS classes we injected
        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
        grid.style.gap = '1.5rem';

        WAREHOUSE_CATEGORIES.forEach(cat => {
            const data = warehouseData[cat.id] || { ...DEFAULT_WAREHOUSE_DOC };
            const stock = data.stockRemaining || 0;
            const minStock = data.minimumStock || 0;
            const isLow = stock <= minStock;
            const outDel = data.outForDelivery || 0;
            const rawOrd = data.rawMaterialsOrdered || 0;
            const rawInv = data.rawMaterialsInInventory || 0;
            const prodRate = data.productionRatePerDay || 0;
            const lastDate = data.lastBatchDate;

            let batchDateDisplay = 'N/A';
            if (lastDate) {
                batchDateDisplay = (lastDate.toDate ? lastDate.toDate() : new Date(lastDate)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
            }

            const meta = categoryMetadata[cat.id] || { img: '', sku: 'UNKNOWN', subtitle: '', tags: [] };
            const tagsHtml = meta.tags.map(t => `<span class="wh-tag">${t}</span>`).join('');

            const card = document.createElement('div');
            card.className = `wh-product-card group`;
            card.innerHTML = `
                <div class="wh-product-img-box">
                    <img src="${meta.img}" alt="${cat.name}" class="wh-product-img">
                </div>
                
                <div class="wh-product-details">
                    <div>
                        <div class="wh-sku-wrap">
                            <span class="wh-sku-dot ${isLow ? 'low' : 'good'}"></span>
                        </div>
                        <h3 class="wh-product-title">${cat.name}</h3>
                        <p class="wh-product-subtitle">${meta.subtitle} &bull; Batch: <span style="color:var(--text-primary);cursor:pointer;" onclick="startEditFieldNew('${cat.id}', 'lastBatchDate', 'date')" id="val-${cat.id}-lastBatchDate">${batchDateDisplay}</span></p>
                        <div id="wrap-${cat.id}-lastBatchDate" style="display:none;"></div> <!-- Placeholder for date edit -->
                    </div>
                    <div class="wh-product-tags">${tagsHtml}</div>
                </div>

                <div class="wh-metrics-grid">
                    ${buildMetricBox(cat.id, 'stockRemaining', 'Available', stock)}
                    ${buildMetricBox(cat.id, 'minimumStock', 'Threshold', minStock)}
                    ${buildMetricBox(cat.id, 'rawMaterialsInInventory', 'Raw Stock', rawInv)}
                    ${buildMetricBox(cat.id, 'rawMaterialsOrdered', 'Ordered', rawOrd)}
                    ${buildMetricBox(cat.id, 'productionRatePerDay', 'Daily Prod', prodRate)}
                    ${buildMetricBox(cat.id, 'outForDelivery', 'Delivered', outDel)}
                </div>
            `;
            grid.appendChild(card);
        });
    }

    function buildMetricBox(catId, field, label, val) {
        return `
            <div class="wh-metric-box" id="wrap-${catId}-${field}" onclick="startEditFieldNew('${catId}', '${field}', 'number')">
                <p class="wh-metric-label">${label}</p>
                <p class="wh-metric-value" id="val-${catId}-${field}">${val}</p>
            </div>
        `;
    }

    window.startEditFieldNew = (catId, field, type) => {
        const wrap = document.getElementById(`wrap-${catId}-${field}`);
        if (!wrap) return;
        
        // Prevent double clicking
        if (wrap.querySelector('input')) return;

        const valSpan = document.getElementById(`val-${catId}-${field}`);
        const currentText = valSpan.textContent.trim();

        let inputHtml = '';
        if (type === 'date') {
            // For date, we hide the text and show input inside the placeholder
            wrap.style.display = 'flex';
            wrap.style.marginTop = '4px';
            inputHtml = `<input type="date" id="input-${catId}-${field}" class="field-input" style="color-scheme:dark; width: 110px;">`;
        } else {
            inputHtml = `<input type="number" id="input-${catId}-${field}" value="${currentText}" class="field-input" step="any" onclick="event.stopPropagation()">`;
        }

        wrap.innerHTML = `
            ${inputHtml}
            <button class="btn-save-field" onclick="event.stopPropagation(); saveEditFieldNew('${catId}', '${field}', '${type}')">SAVE</button>
        `;
    };

    window.saveEditFieldNew = async (catId, field, type) => {
        const input = document.getElementById(`input-${catId}-${field}`);
        if (!input) return;
        
        let newVal = input.value;

        if (type === 'number') {
            newVal = parseFloat(newVal) || 0;
        } else if (type === 'date') {
            newVal = newVal ? firebase.firestore.FieldValue.serverTimestamp() : null;
            if (newVal) {
                const pickedDate = new Date(input.value);
                newVal = firebase.firestore.Timestamp.fromDate(pickedDate);
            }
        }

        try {
            await db.collection('warehouse').doc(catId).set({
                [field]: newVal,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
                lastUpdatedBy: currentUser
            }, { merge: true });
            showToast('Warehouse Updated', 'Field saved successfully.', 'success');
        } catch (e) {
            console.error(e);
            showToast('Error', 'Failed to update field.', 'danger');
        }
    };

    // ----- NOTIFICATIONS CONFIG -----
    const notifSettingsBtn = document.getElementById('notifSettingsBtn');
    const notifModal = document.getElementById('notifModal');
    const closeNotifBtn = document.querySelector('.close-notif-btn');
    const notifForm = document.getElementById('notifForm');

    if (notifSettingsBtn && notifModal) {
        notifSettingsBtn.addEventListener('click', () => {
            notifModal.style.display = 'flex';
            loadNotifSettings();
        });
    }
    if (closeNotifBtn && notifModal) {
        closeNotifBtn.addEventListener('click', () => { notifModal.style.display = 'none'; });
    }
    window.addEventListener('click', e => {
        if (e.target === notifModal) notifModal.style.display = 'none';
    });

    async function loadNotifSettings() {
        try {
            const doc = await db.collection('settings').doc('notifications').get();
            if (doc.exists) {
                const data = doc.data();
                document.getElementById('notifEmail').value = data.email || '';
                document.getElementById('notifPhone').value = data.phone || '';
                document.getElementById('browserNotifToggle').checked = data.browserNotifications === true;
            }
        } catch (e) { console.error("Error loading alert settings", e); }
    }

    if (notifForm) {
        notifForm.addEventListener('submit', async e => {
            e.preventDefault();
            const email = document.getElementById('notifEmail').value;
            const phone = document.getElementById('notifPhone').value;
            const browserNotifications = document.getElementById('browserNotifToggle').checked;

            try {
                await db.collection('settings').doc('notifications').set({
                    email, phone, browserNotifications, updatedBy: currentUser
                });
                notifModal.style.display = 'none';
                showToast('Settings Saved', 'Alert configurations updated successfully.', 'success');
            } catch (err) {
                console.error(err);
                showToast('Error', 'Failed to save settings.', 'danger');
            }
        });
    }

    const saveDesignBtn = document.getElementById('saveDesignBtn');
    if (saveDesignBtn) {
        saveDesignBtn.addEventListener('click', async () => {
            try {
                const content = document.getElementById('designEditor').value;
                await db.collection('settings').doc('design').set({ content, updatedBy: currentUser });
                showToast('Design Saved', 'Design system updated successfully.', 'success');
            } catch (e) {
                console.error(e);
                showToast('Error', 'Failed to save design.', 'danger');
            }
        });
    }

    // =========================================================================
    // =========================== CALENDAR WORK TRACKER ========================
    // =========================================================================
    let trackerMembers = [];
    let trackerDates = [];
    let trackerTasks = [];
    let memberPaymentTotalsById = {};
    let memberTransactions = [];
    let selectedPaymentMemberId = '';
    let draftMemberTransactionId = '';
    let selectedDayFilter = 'all';
    let selectedMemberFilter = 'all';
    let selectedWagePeriodFilter = 'all';
    let selectedComparisonPeriodFilter = 'all';
    let selectedWagesDashboardMemberFilter = 'all';
    let selectedWagesDashboardPeriodFilter = 'all';

    const DAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const VALID_TRANSACTION_KINDS = ['wagePayment', 'loan', 'loanPayment', 'expense', 'expensePayment'];

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function rupeesToPaise(val) {
        const num = parseFloat(val);
        if (!Number.isFinite(num)) return 0;
        return Math.round(num * 100);
    }

    function formatRupeesFromPaise(paise) {
        const val = Number(paise) || 0;
        const absStr = (Math.abs(val) / 100).toFixed(2);
        return val < 0 ? `-₹${absStr}` : `₹${absStr}`;
    }

    // Disambiguate display label when multiple tracker_members share a display name
    function formatMemberOptionLabel(member, membersList = trackerMembers) {
        const normName = (member.name || '').trim().toLowerCase();
        const dupCount = membersList.filter(m => (m.name || '').trim().toLowerCase() === normName).length;
        const rolePart = member.role ? ` (${member.role})` : '';
        if (dupCount > 1) {
            return `${member.name}${rolePart} [${String(member.id || '').slice(0, 6)}]`;
        }
        return `${member.name}${rolePart}`;
    }

    // Resolve a task's owner strictly by memberId, or by unique exact name match only (never guess ambiguous names)
    function resolveTaskMemberId(task, membersList = trackerMembers) {
        if (task && typeof task.memberId === 'string' && task.memberId.trim()) {
            return { status: 'matched', memberId: task.memberId.trim() };
        }
        const taskName = (task && task.memberName ? task.memberName : '').trim().toLowerCase();
        if (!taskName) return { status: 'unmatched', memberId: null };
        const matches = membersList.filter(m => (m.name || '').trim().toLowerCase() === taskName);
        if (matches.length === 1) {
            return { status: 'matched', memberId: matches[0].id };
        }
        if (matches.length > 1) {
            return { status: 'ambiguous', memberId: null, candidates: matches };
        }
        return { status: 'unmatched', memberId: null };
    }

    function getMemberDisplayNameById(memberId, membersList = trackerMembers, fallbackName = '') {
        const member = membersList.find(m => m.id === memberId);
        if (!member) return fallbackName || 'Unknown Member';
        const normName = (member.name || '').trim().toLowerCase();
        const dupCount = membersList.filter(m => (m.name || '').trim().toLowerCase() === normName).length;
        return dupCount > 1 ? formatMemberOptionLabel(member, membersList) : member.name;
    }

    // Helper: Format local YYYY-MM-DD without UTC timezone shift
    function formatLocalIsoDate(year, monthZeroBased, day) {
        return `${year}-${String(monthZeroBased + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    // Helper: Safely calculate cost for older tasks missing calculatedCost
    function getTaskCalculatedCost(task) {
        let cost = parseFloat(task.calculatedCost);
        if (isNaN(cost)) {
            if (task.wageCategory === 'production') {
                const h = parseFloat(task.hours) || 0;
                cost = h > 0 ? (h <= 4 ? 100 : 200) : 0;
            }
            else if (task.wageCategory === 'delivery') cost = task.hasVehicle ? 150 : 50;
            else if (task.wageCategory === 'meeting') cost = parseFloat(task.commissionAmount) || 0;
            else cost = 0;
        }
        return cost;
    }

    // Helper: Convert task date ("MON 29", ISO "2026-11-28", or DD/MM/YYYY) to local midnight timestamp
    function getTaskLogicalDate(task) {
        const dateStr = (task.dateStr || '').trim();

        // 1. Explicit year & month stored on the document
        if (typeof task.year === 'number' && typeof task.month === 'number') {
            const match = dateStr.match(/\d+/);
            const day = match ? parseInt(match[0], 10) : (task.isoDate ? parseInt(task.isoDate.split('-')[2], 10) : 1);
            return new Date(task.year, task.month, day).getTime();
        }

        // 2. Explicit local YYYY-MM-DD isoDate
        const isoMatch = typeof task.isoDate === 'string' && task.isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (isoMatch) {
            return new Date(parseInt(isoMatch[1], 10), parseInt(isoMatch[2], 10) - 1, parseInt(isoMatch[3], 10)).getTime();
        }

        // 3. dateStr stored as YYYY-MM-DD
        const strIsoMatch = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (strIsoMatch) {
            return new Date(parseInt(strIsoMatch[1], 10), parseInt(strIsoMatch[2], 10) - 1, parseInt(strIsoMatch[3], 10)).getTime();
        }

        // 4. dateStr stored as DD/MM/YYYY
        const dmyMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (dmyMatch) {
            return new Date(parseInt(dmyMatch[3], 10), parseInt(dmyMatch[2], 10) - 1, parseInt(dmyMatch[1], 10)).getTime();
        }

        // 5. Legacy "THU 5" / "SAT 28" format resolved relative to createdAt + weekday check
        const match = dateStr.match(/\d+/);
        if (!match) return task.createdAt || 0;
        const day = parseInt(match[0], 10);
        const weekdayMatch = dateStr.toUpperCase().match(/^(SUN|MON|TUE|WED|THU|FRI|SAT)\b/);
        const weekdayPrefix = weekdayMatch ? weekdayMatch[1] : null;

        const createdDate = (task.createdAt && typeof task.createdAt.toDate === 'function')
            ? task.createdAt.toDate()
            : new Date(task.createdAt || Date.now());
        const now = new Date();
        const year = createdDate.getFullYear();
        const month = createdDate.getMonth();

        const weekdayMatches = (y, m, d) => {
            const candidate = new Date(y, m, d);
            if (candidate.getMonth() !== m || candidate.getDate() !== d) return false;
            return !weekdayPrefix || DAYS_SHORT[candidate.getDay()] === weekdayPrefix;
        };

        // Prefer createdDate's own month whenever the weekday matches (prevents Nov 5 logged on Nov 28 from rolling to Dec)
        if (weekdayPrefix && weekdayMatches(year, month, day)) {
            return new Date(year, month, day).getTime();
        }

        // Logged early in month (1-7) for late-month day (24-31) -> previous month
        if (createdDate.getDate() <= 7 && day >= 24) {
            let py = year, pm = month - 1;
            if (pm < 0) { pm = 11; py -= 1; }
            if (weekdayMatches(py, pm, day)) {
                return new Date(py, pm, day).getTime();
            }
        }

        // Logged late in month (24-31) for early-month day (1-7) -> only roll forward if weekday proves next month
        // and that month has already started (never prematurely create future months like Dec before Dec 1)
        if (createdDate.getDate() >= 24 && day <= 7 && weekdayPrefix) {
            let ny = year, nm = month + 1;
            if (nm > 11) { nm = 0; ny += 1; }
            const isNotFutureMonth = ny < now.getFullYear() || (ny === now.getFullYear() && nm <= now.getMonth());
            if (isNotFutureMonth && weekdayMatches(ny, nm, day)) {
                return new Date(ny, nm, day).getTime();
            }
        }

        return new Date(year, month, day).getTime();
    }

    // Helper: Get local YYYY-MM-DD key for a task
    function getTaskLocalDateKey(task) {
        const ts = task._logicalDate || getTaskLogicalDate(task);
        if (!ts) return '';
        const d = new Date(ts);
        return formatLocalIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
    }

    // Helper: Collapse identical duplicate logs (e.g. accidental double-clicks or double-syncs)
    // while keeping distinct tasks on the same day (different task name or hours).
    function deduplicateTrackerTasks(tasks) {
        const map = new Map();
        tasks.forEach(task => {
            const memberKey = (task.memberName || '').trim().toLowerCase();
            const dateKey = getTaskLocalDateKey(task);
            const catKey = (task.wageCategory || '').trim().toLowerCase();
            const nameKey = (task.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
            const hoursKey = parseFloat(task.hours) || 0;
            const vehicleKey = catKey === 'delivery' ? Boolean(task.hasVehicle) : false;
            const commKey = catKey === 'meeting' ? (parseFloat(task.commissionAmount) || 0) : 0;

            const sig = `${memberKey}|${dateKey}|${catKey}|${nameKey}|${hoursKey}|${vehicleKey}|${commKey}`;
            if (!map.has(sig)) {
                map.set(sig, task);
            } else {
                // Preserve 'paid' status if any duplicate copy was marked paid
                const existing = map.get(sig);
                if (existing.paymentStatus !== 'paid' && task.paymentStatus === 'paid') {
                    map.set(sig, task);
                }
            }
        });
        return Array.from(map.values());
    }

    // Helper: Aggregate Production hours per member per day before applying <=4h (₹100) vs >4h (₹200) flat rule
    function buildWageEntries(tasks, membersList = trackerMembers) {
        const deduped = deduplicateTrackerTasks(tasks);
        const productionGroups = new Map();
        const entries = [];

        deduped.forEach(task => {
            const cat = (task.wageCategory || '').trim().toLowerCase();
            const resolved = resolveTaskMemberId(task, membersList);
            const resolvedMemberKey = resolved.status === 'matched'
                ? resolved.memberId
                : `name:${(task.memberName || '').trim().toLowerCase()}`;
            const displayMemberName = resolved.status === 'matched'
                ? getMemberDisplayNameById(resolved.memberId, membersList, task.memberName)
                : task.memberName;

            if (cat === 'production') {
                const dateKey = getTaskLocalDateKey(task);
                const groupKey = `${resolvedMemberKey}|${dateKey}`;
                if (!productionGroups.has(groupKey)) {
                    productionGroups.set(groupKey, []);
                }
                productionGroups.get(groupKey).push({ task, resolved, displayMemberName });
            } else {
                const cost = getTaskCalculatedCost(task);
                const costPaise = rupeesToPaise(cost);
                const isHistoricalPaid = task.paymentStatus === 'paid';
                let breakdown = '';
                if (cat === 'delivery') {
                    breakdown = `Delivery (${task.hasVehicle ? 'With Vehicle ₹150' : 'No Vehicle ₹50'})`;
                } else if (cat === 'meeting') {
                    breakdown = `Meeting / Client (Commission ₹${task.commissionAmount || 0})`;
                } else {
                    breakdown = `Other work — ${task.name || ''}`.trim();
                }

                entries.push({
                    taskIds: [task.id],
                    resolvedMemberId: resolved.status === 'matched' ? resolved.memberId : null,
                    resolutionStatus: resolved.status,
                    dateStr: task.dateStr,
                    localDateKey: getTaskLocalDateKey(task),
                    _logicalDate: task._logicalDate,
                    memberName: displayMemberName,
                    rawMemberName: task.memberName,
                    wageCategory: cat || 'others',
                    hours: parseFloat(task.hours) || 0,
                    effectiveCost: cost,
                    effectiveCostPaise: costPaise,
                    historicalPaidPaise: isHistoricalPaid ? costPaise : 0,
                    paymentStatus: task.paymentStatus || 'pending',
                    breakdown
                });
            }
        });

        productionGroups.forEach(groupItems => {
            // Sort earliest created first within the day for deterministic display
            const orderedItems = [...groupItems].sort((a, b) => (a.task.createdAt || 0) - (b.task.createdAt || 0));
            const ordered = orderedItems.map(i => i.task);
            const firstItem = orderedItems[0];
            const totalHours = ordered.reduce((sum, t) => sum + (parseFloat(t.hours) || 0), 0);
            const dailyWage = totalHours > 0 ? (totalHours <= 4 ? 100 : 200) : 0;
            const dailyWagePaise = rupeesToPaise(dailyWage);
            const paidTasks = ordered.filter(t => t.paymentStatus === 'paid');
            const allPaid = ordered.length > 0 && paidTasks.length === ordered.length;
            let historicalPaidPaise = 0;
            if (paidTasks.length > 0) {
                historicalPaidPaise = allPaid
                    ? dailyWagePaise
                    : Math.min(dailyWagePaise, paidTasks.reduce((s, t) => s + rupeesToPaise(getTaskCalculatedCost(t)), 0));
            }

            let breakdown = '';
            if (ordered.length === 1) {
                breakdown = `${totalHours}h logged (${totalHours <= 4 ? '₹100 flat ≤4h' : '₹200 flat >4h'})`;
            } else {
                const parts = ordered.map(t => `${parseFloat(t.hours) || 0}h`).join(' + ');
                breakdown = `${totalHours}h total (${ordered.length} logs: ${parts} — ${totalHours <= 4 ? '₹100 flat ≤4h' : '₹200 flat >4h'})`;
            }

            entries.push({
                taskIds: ordered.map(t => t.id),
                resolvedMemberId: firstItem.resolved.status === 'matched' ? firstItem.resolved.memberId : null,
                resolutionStatus: firstItem.resolved.status,
                dateStr: ordered[0].dateStr,
                localDateKey: getTaskLocalDateKey(ordered[0]),
                _logicalDate: ordered[0]._logicalDate,
                memberName: firstItem.displayMemberName,
                rawMemberName: ordered[0].memberName,
                wageCategory: 'production',
                hours: totalHours,
                effectiveCost: dailyWage,
                effectiveCostPaise: dailyWagePaise,
                historicalPaidPaise,
                paymentStatus: allPaid ? 'paid' : 'pending',
                breakdown
            });
        });

        return entries;
    }

    // Compute all-time earned wages, historical paid flag totals, and historical history items for a single memberId
    function computeMemberAllTimeWageStats(memberId, tasks = trackerTasks, membersList = trackerMembers) {
        const VALID_CATEGORIES = ['production', 'delivery', 'meeting', 'others'];
        const memberTasks = (tasks || []).filter(t => {
            if (!VALID_CATEGORIES.includes((t.wageCategory || '').toLowerCase())) return false;
            const res = resolveTaskMemberId(t, membersList);
            return res.status === 'matched' && res.memberId === memberId;
        });

        const entries = buildWageEntries(memberTasks, membersList);
        let earnedPaise = 0;
        let historicalPaidPaise = 0;
        const historicalPaidItems = [];

        entries.forEach(entry => {
            earnedPaise += entry.effectiveCostPaise || 0;
            if ((entry.historicalPaidPaise || 0) > 0) {
                historicalPaidPaise += entry.historicalPaidPaise;
                historicalPaidItems.push({
                    id: `hist_${entry.taskIds.join('_')}`,
                    memberId,
                    kind: 'historicalWagePaid',
                    amountPaise: entry.historicalPaidPaise,
                    date: entry.localDateKey || formatLocalIsoDate(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()),
                    method: 'Historical Task Flag',
                    note: `${entry.breakdown} (original payment date/amount not recorded)`,
                    createdAt: entry._logicalDate || 0,
                    isHistorical: true
                });
            }
        });

        return { earnedPaise, historicalPaidPaise, historicalPaidItems };
    }

    // Compute all three category balances + total owed (in paise) for a specific memberId
    function computeMemberBalancesPaise(memberId, tasks = trackerTasks, membersList = trackerMembers, totalsById = memberPaymentTotalsById) {
        const wageStats = computeMemberAllTimeWageStats(memberId, tasks, membersList);
        const totals = (totalsById && totalsById[memberId]) || {};
        const wagesAdjPaise = Number(totals.wagesPaise) || 0; // negative cumulative adjustment from wagePayment
        const loansDuePaise = Number(totals.loansPaise) || 0;
        const expensesDuePaise = Number(totals.expensesPaise) || 0;
        const newWagePaymentsPaise = -wagesAdjPaise;
        const totalWagesPaidPaise = wageStats.historicalPaidPaise + newWagePaymentsPaise;
        const wagesDuePaise = wageStats.earnedPaise - wageStats.historicalPaidPaise + wagesAdjPaise;
        const totalOwedPaise = wagesDuePaise + loansDuePaise + expensesDuePaise;

        return {
            earnedPaise: wageStats.earnedPaise,
            historicalPaidPaise: wageStats.historicalPaidPaise,
            newWagePaymentsPaise,
            totalWagesPaidPaise,
            wagesDuePaise,
            loansDuePaise,
            expensesDuePaise,
            totalOwedPaise,
            historicalPaidItems: wageStats.historicalPaidItems
        };
    }

    const MAX_ITEMS_PER_SETTLEMENT = 50;
    const VALID_EXPENSE_CATEGORIES = ['rickshaw', 'fuel', 'water', 'materials', 'other'];
    const VALID_EXPENSE_PAYERS = ['member', 'business_cash', 'existing_loan', 'mixed'];

    // Build open payable items for a member & category ('wage', 'expense', 'loan'), ordered oldest effective date first with stable ID tie-break
    function computeOpenSettlementItems(memberId, category, tasks = trackerTasks, membersList = trackerMembers, transactions = memberTransactions) {
        if (!memberId) return [];
        const activeTxs = (transactions || []).filter(tx => tx.memberId === memberId && !tx.reversedByEventId && tx.kind !== 'reversal');

        // Sum allocated amounts per itemId from active settlement receipts
        const allocatedByItem = {};
        activeTxs.forEach(tx => {
            if (Array.isArray(tx.allocations)) {
                tx.allocations.forEach(a => {
                    if (a && a.itemId) {
                        allocatedByItem[a.itemId] = (allocatedByItem[a.itemId] || 0) + (Number(a.amountPaise) || 0);
                    }
                });
            }
        });

        const items = [];
        if (category === 'wage') {
            const VALID_CATEGORIES = ['production', 'delivery', 'meeting', 'others'];
            const memberTasks = (tasks || []).filter(t => {
                if (!VALID_CATEGORIES.includes((t.wageCategory || '').toLowerCase())) return false;
                const res = resolveTaskMemberId(t, membersList);
                return res.status === 'matched' && res.memberId === memberId;
            });
            const entries = buildWageEntries(memberTasks, membersList);
            entries.forEach(entry => {
                const earnedPaise = entry.effectiveCostPaise || 0;
                const histPaidPaise = entry.historicalPaidPaise || 0;
                if (earnedPaise <= 0) return;
                const itemId = entry.wageCategory === 'production'
                    ? `wage_prod_${memberId}_${entry.localDateKey}`
                    : `wage_task_${entry.taskIds[0]}`;
                const allocatedPaise = histPaidPaise + (allocatedByItem[itemId] || 0);
                const remainingPaise = Math.max(0, earnedPaise - allocatedPaise);
                if (remainingPaise > 0) {
                    items.push({
                        itemId,
                        kind: 'wage',
                        sourceKey: entry.taskIds.join(','),
                        workDate: entry.localDateKey || '',
                        dateLabel: entry.dateStr || entry.localDateKey || '',
                        description: entry.breakdown || entry.wageCategory,
                        earnedPaise,
                        allocatedPaise,
                        remainingPaise
                    });
                }
            });
        } else if (category === 'expense') {
            activeTxs.filter(tx => tx.kind === 'expense').forEach(tx => {
                const payablePaise = tx.payablePaise !== undefined
                    ? Number(tx.payablePaise) || 0
                    : (tx.payer === 'business_cash' || tx.payer === 'existing_loan' ? 0 : (Number(tx.amountPaise) || 0));
                if (payablePaise <= 0) return;
                const itemId = `exp_${tx.id}`;
                const allocatedPaise = allocatedByItem[itemId] || 0;
                const remainingPaise = Math.max(0, payablePaise - allocatedPaise);
                if (remainingPaise > 0) {
                    items.push({
                        itemId,
                        kind: 'expense',
                        sourceKey: tx.id,
                        workDate: tx.date || '',
                        dateLabel: tx.date || '',
                        description: `${tx.category || 'expense'}${tx.note ? ` — ${tx.note}` : ''}`,
                        earnedPaise: payablePaise,
                        allocatedPaise,
                        remainingPaise
                    });
                }
            });
        } else if (category === 'loan') {
            activeTxs.filter(tx => tx.kind === 'loan').forEach(tx => {
                const loanPaise = Number(tx.amountPaise) || 0;
                if (loanPaise <= 0) return;
                const itemId = `loan_${tx.id}`;
                const allocatedPaise = allocatedByItem[itemId] || 0;
                const remainingPaise = Math.max(0, loanPaise - allocatedPaise);
                if (remainingPaise > 0) {
                    items.push({
                        itemId,
                        kind: 'loan',
                        sourceKey: tx.id,
                        workDate: tx.date || '',
                        dateLabel: tx.date || '',
                        description: tx.note || 'Member loan',
                        earnedPaise: loanPaise,
                        allocatedPaise,
                        remainingPaise
                    });
                }
            });
        }

        // Oldest work/expense date first with stable itemId tie-break
        items.sort((a, b) => {
            const dCmp = String(a.workDate || '').localeCompare(String(b.workDate || ''));
            if (dCmp !== 0) return dCmp;
            return String(a.itemId).localeCompare(String(b.itemId));
        });
        return items;
    }

    // Allocate a payment amount oldest-first across open items (or against one specific targetItemId)
    function allocatePaymentOldestFirst(openItems, amountPaise, targetItemId = '') {
        if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
            return { allocations: [], remainingUnallocatedPaise: 0 };
        }
        const candidates = targetItemId
            ? openItems.filter(it => it.itemId === targetItemId)
            : openItems;

        const allocations = [];
        let left = amountPaise;

        for (let i = 0; i < candidates.length && left > 0; i++) {
            const item = candidates[i];
            if (item.remainingPaise <= 0) continue;
            if (allocations.length >= MAX_ITEMS_PER_SETTLEMENT) {
                throw new Error(`Payment spans more than ${MAX_ITEMS_PER_SETTLEMENT} open items. Please settle in smaller batches or select a specific item.`);
            }
            const take = Math.min(left, item.remainingPaise);
            allocations.push({
                itemId: item.itemId,
                sourceKey: item.sourceKey,
                workDate: item.workDate,
                description: item.description,
                amountPaise: take
            });
            left -= take;
        }

        return { allocations, remainingUnallocatedPaise: left };
    }

    // Atomically write a member_transactions receipt + update member_payment_totals/{memberId} with item allocation, snapshots & idempotency
    async function recordMemberTransaction({
        memberId,
        kind,
        amountPaise,
        date,
        method,
        note = '',
        draftId,
        category = 'other',
        payer = 'member',
        businessPaidPaise = 0,
        taskId = '',
        targetItemId = '',
        operatorUid = '',
        firestore = db,
        tasksSnapshot = trackerTasks,
        membersSnapshot = trackerMembers,
        transactionsSnapshot = memberTransactions
    }) {
        if (!memberId) throw new Error('Please select a member.');
        if (!VALID_TRANSACTION_KINDS.includes(kind)) throw new Error('Invalid transaction type.');
        if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
            throw new Error('Enter a valid amount greater than ₹0.');
        }
        if (!date) throw new Error('Please select a transaction date.');
        if (!method) throw new Error('Please select a payment method.');

        const safeCategory = VALID_EXPENSE_CATEGORIES.includes(category) ? category : 'other';
        const safePayer = VALID_EXPENSE_PAYERS.includes(payer) ? payer : 'member';
        const safeBusinessPaise = Number.isInteger(businessPaidPaise) && businessPaidPaise > 0 ? businessPaidPaise : 0;

        const txCol = firestore.collection('member_transactions');
        const totalsRef = firestore.collection('member_payment_totals').doc(memberId);
        const txId = draftId || txCol.doc().id;
        const txRef = txCol.doc(txId);

        const wageStats = computeMemberAllTimeWageStats(memberId, tasksSnapshot, membersSnapshot);

        return firestore.runTransaction(async (tx) => {
            // Read receipt first for idempotency & conflict check
            const existingTxSnap = await tx.get(txRef);
            if (existingTxSnap && existingTxSnap.exists) {
                const prev = existingTxSnap.data() || {};
                if (prev.memberId === memberId && prev.kind === kind && Number(prev.amountPaise) === amountPaise) {
                    return { status: 'duplicate', id: txId, receipt: prev };
                }
                throw new Error('Conflicting reuse of transaction request ID. Please refresh and retry.');
            }

            const totalsSnap = await tx.get(totalsRef);
            const cur = (totalsSnap && totalsSnap.exists && totalsSnap.data()) ? totalsSnap.data() : {};
            const curWagesAdj = Number(cur.wagesPaise) || 0;
            const curLoans = Number(cur.loansPaise) || 0;
            const curExpenses = Number(cur.expensesPaise) || 0;

            let nextWagesAdj = curWagesAdj;
            let nextLoans = curLoans;
            let nextExpenses = curExpenses;
            let wageDeltaPaise = 0;
            let expenseDeltaPaise = 0;
            let loanDeltaPaise = 0;
            let beforePaise = 0;
            let afterPaise = 0;
            let allocations = [];
            let payablePaise = amountPaise;
            let totalCostPaise = amountPaise;

            if (kind === 'wagePayment') {
                const curWagesDue = wageStats.earnedPaise - wageStats.historicalPaidPaise + curWagesAdj;
                if (amountPaise > curWagesDue) {
                    throw new Error(`Wage payment (${formatRupeesFromPaise(amountPaise)}) exceeds wages due (${formatRupeesFromPaise(Math.max(0, curWagesDue))}). Refresh if tasks changed.`);
                }
                const openWageItems = computeOpenSettlementItems(memberId, 'wage', tasksSnapshot, membersSnapshot, transactionsSnapshot);
                const openTotal = openWageItems.reduce((s, it) => s + it.remainingPaise, 0);
                if (openTotal >= amountPaise) {
                    const allocRes = allocatePaymentOldestFirst(openWageItems, amountPaise, targetItemId);
                    if (targetItemId && allocRes.remainingUnallocatedPaise > 0) {
                        throw new Error('Selected wage item has less remaining balance than entered. Refresh and try again.');
                    }
                    allocations = allocRes.allocations;
                }
                beforePaise = curWagesDue;
                afterPaise = curWagesDue - amountPaise;
                wageDeltaPaise = -amountPaise;
                nextWagesAdj = curWagesAdj - amountPaise;
            } else if (kind === 'loan') {
                beforePaise = curLoans;
                afterPaise = curLoans + amountPaise;
                loanDeltaPaise = amountPaise;
                nextLoans = curLoans + amountPaise;
            } else if (kind === 'loanPayment') {
                if (amountPaise > curLoans) {
                    throw new Error(`Loan repayment (${formatRupeesFromPaise(amountPaise)}) exceeds loan due (${formatRupeesFromPaise(Math.max(0, curLoans))}).`);
                }
                const openLoanItems = computeOpenSettlementItems(memberId, 'loan', tasksSnapshot, membersSnapshot, transactionsSnapshot);
                const openTotal = openLoanItems.reduce((s, it) => s + it.remainingPaise, 0);
                if (openTotal >= amountPaise) {
                    const allocRes = allocatePaymentOldestFirst(openLoanItems, amountPaise, targetItemId);
                    if (targetItemId && allocRes.remainingUnallocatedPaise > 0) {
                        throw new Error('Selected loan item has less remaining balance than entered.');
                    }
                    allocations = allocRes.allocations;
                }
                beforePaise = curLoans;
                afterPaise = curLoans - amountPaise;
                loanDeltaPaise = -amountPaise;
                nextLoans = curLoans - amountPaise;
            } else if (kind === 'expense') {
                if (safePayer === 'business_cash' || safePayer === 'existing_loan') {
                    // Cost-only record: business cash or already-recorded loan creates zero second debt
                    payablePaise = 0;
                    totalCostPaise = amountPaise;
                    expenseDeltaPaise = 0;
                    beforePaise = curExpenses;
                    afterPaise = curExpenses;
                } else if (safePayer === 'mixed') {
                    // Mixed funding: only member-funded portion increases reimbursement due
                    payablePaise = amountPaise;
                    totalCostPaise = amountPaise + safeBusinessPaise;
                    expenseDeltaPaise = amountPaise;
                    beforePaise = curExpenses;
                    afterPaise = curExpenses + amountPaise;
                    nextExpenses = curExpenses + amountPaise;
                } else {
                    payablePaise = amountPaise;
                    totalCostPaise = amountPaise;
                    expenseDeltaPaise = amountPaise;
                    beforePaise = curExpenses;
                    afterPaise = curExpenses + amountPaise;
                    nextExpenses = curExpenses + amountPaise;
                }
            } else if (kind === 'expensePayment') {
                if (amountPaise > curExpenses) {
                    throw new Error(`Expense reimbursement (${formatRupeesFromPaise(amountPaise)}) exceeds expenses due (${formatRupeesFromPaise(Math.max(0, curExpenses))}).`);
                }
                const openExpItems = computeOpenSettlementItems(memberId, 'expense', tasksSnapshot, membersSnapshot, transactionsSnapshot);
                const openTotal = openExpItems.reduce((s, it) => s + it.remainingPaise, 0);
                if (openTotal >= amountPaise) {
                    const allocRes = allocatePaymentOldestFirst(openExpItems, amountPaise, targetItemId);
                    if (targetItemId && allocRes.remainingUnallocatedPaise > 0) {
                        throw new Error('Selected expense item has less remaining balance than entered.');
                    }
                    allocations = allocRes.allocations;
                }
                beforePaise = curExpenses;
                afterPaise = curExpenses - amountPaise;
                expenseDeltaPaise = -amountPaise;
                nextExpenses = curExpenses - amountPaise;
            }

            const nowTs = Date.now();
            const receipt = {
                memberId,
                kind,
                amountPaise,
                payablePaise,
                totalCostPaise,
                wageDeltaPaise,
                expenseDeltaPaise,
                loanDeltaPaise,
                beforePaise,
                afterPaise,
                allocations,
                date,
                method,
                note: String(note || '').trim(),
                operatorUid: operatorUid || (typeof currentUser === 'string' ? currentUser : '') || 'operator',
                createdAt: nowTs
            };
            if (kind === 'expense') {
                receipt.category = safeCategory;
                receipt.payer = safePayer;
                receipt.memberPaidPaise = payablePaise;
                receipt.businessPaidPaise = safePayer === 'business_cash' || safePayer === 'existing_loan' ? totalCostPaise : safeBusinessPaise;
                if (taskId) receipt.taskId = taskId;
            }

            tx.set(txRef, receipt);
            const totalsUpdate = {
                memberId,
                wagesPaise: nextWagesAdj,
                loansPaise: nextLoans,
                expensesPaise: nextExpenses,
                updatedAt: nowTs
            };
            if (kind === 'wagePayment' || kind === 'loanPayment' || kind === 'expensePayment') {
                totalsUpdate.lastPaymentDate = date;
                totalsUpdate.lastPaymentAmountPaise = amountPaise;
            }
            tx.set(totalsRef, totalsUpdate, { merge: true });

            return {
                status: 'created',
                id: txId,
                receipt,
                totals: { wagesPaise: nextWagesAdj, loansPaise: nextLoans, expensesPaise: nextExpenses }
            };
        });
    }

    // Linked reversal for correcting a posted receipt without erasing original history
    async function reverseMemberTransaction({
        memberId,
        originalTxId,
        reason = 'Linked reversal correction',
        draftReversalId,
        operatorUid = '',
        firestore = db
    }) {
        if (!memberId || !originalTxId) throw new Error('Missing receipt to reverse.');
        const txCol = firestore.collection('member_transactions');
        const originalRef = txCol.doc(originalTxId);
        const revId = draftReversalId || `rev_${originalTxId}`;
        const reversalRef = txCol.doc(revId);
        const totalsRef = firestore.collection('member_payment_totals').doc(memberId);

        return firestore.runTransaction(async (tx) => {
            const existingRevSnap = await tx.get(reversalRef);
            if (existingRevSnap && existingRevSnap.exists) {
                return { status: 'duplicate', id: revId };
            }

            const origSnap = await tx.get(originalRef);
            if (!origSnap || !origSnap.exists) throw new Error('Original receipt not found.');
            const orig = origSnap.data() || {};
            if (orig.memberId !== memberId) throw new Error('Receipt does not belong to selected member.');
            if (orig.kind === 'reversal' || orig.reversesEventId) throw new Error('Cannot reverse a reversal entry.');
            if (orig.reversedByEventId) throw new Error('Receipt has already been reversed.');

            const totalsSnap = await tx.get(totalsRef);
            const cur = (totalsSnap && totalsSnap.exists && totalsSnap.data()) ? totalsSnap.data() : {};
            const curWagesAdj = Number(cur.wagesPaise) || 0;
            const curLoans = Number(cur.loansPaise) || 0;
            const curExpenses = Number(cur.expensesPaise) || 0;

            // Compute inverse deltas from the original receipt
            const origWageDelta = orig.wageDeltaPaise !== undefined
                ? Number(orig.wageDeltaPaise) || 0
                : (orig.kind === 'wagePayment' ? -(Number(orig.amountPaise) || 0) : 0);
            const origLoanDelta = orig.loanDeltaPaise !== undefined
                ? Number(orig.loanDeltaPaise) || 0
                : (orig.kind === 'loan' ? (Number(orig.amountPaise) || 0) : (orig.kind === 'loanPayment' ? -(Number(orig.amountPaise) || 0) : 0));
            const origExpDelta = orig.expenseDeltaPaise !== undefined
                ? Number(orig.expenseDeltaPaise) || 0
                : (orig.kind === 'expense'
                    ? (orig.payer === 'business_cash' || orig.payer === 'existing_loan' ? 0 : (Number(orig.amountPaise) || 0))
                    : (orig.kind === 'expensePayment' ? -(Number(orig.amountPaise) || 0) : 0));

            const nextWagesAdj = curWagesAdj - origWageDelta;
            const nextLoans = curLoans - origLoanDelta;
            const nextExpenses = curExpenses - origExpDelta;

            const today = new Date();
            const revDate = formatLocalIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
            const nowTs = Date.now();

            tx.set(reversalRef, {
                memberId,
                kind: 'reversal',
                reversesEventId: originalTxId,
                reversedKind: orig.kind,
                amountPaise: Number(orig.amountPaise) || 0,
                wageDeltaPaise: -origWageDelta,
                expenseDeltaPaise: -origExpDelta,
                loanDeltaPaise: -origLoanDelta,
                date: revDate,
                method: orig.method || 'Adjustment',
                note: `${String(reason || 'Linked reversal').trim()} (reverses ${orig.date || originalTxId})`,
                operatorUid: operatorUid || (typeof currentUser === 'string' ? currentUser : '') || 'operator',
                createdAt: nowTs
            });
            tx.update(originalRef, { reversedByEventId: revId });
            tx.set(totalsRef, {
                memberId,
                wagesPaise: nextWagesAdj,
                loansPaise: nextLoans,
                expensesPaise: nextExpenses,
                updatedAt: nowTs
            }, { merge: true });

            return {
                status: 'reversed',
                id: revId,
                totals: { wagesPaise: nextWagesAdj, loansPaise: nextLoans, expensesPaise: nextExpenses }
            };
        });
    }

    // Helper: Filter tasks by period key ('all', 'this_year', 'upcoming', or 'YYYY-M')
    function filterTasksByPeriod(tasks, periodKey) {
        if (!periodKey || periodKey === 'all') return tasks;
        const today = new Date();
        if (periodKey === 'this_year') {
            const startOfYear = new Date(today.getFullYear(), 0, 1).getTime();
            const endOfYear = new Date(today.getFullYear(), 11, 31, 23, 59, 59, 999).getTime();
            return tasks.filter(t => {
                const ts = t._logicalDate || getTaskLogicalDate(t);
                return ts >= startOfYear && ts <= endOfYear;
            });
        }
        if (periodKey === 'upcoming') {
            const endOfCurrentMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
            return tasks.filter(t => (t._logicalDate || getTaskLogicalDate(t)) > endOfCurrentMonth);
        }
        const [yearStr, monthStr] = periodKey.split('-');
        const y = parseInt(yearStr, 10);
        const m = parseInt(monthStr, 10);
        const startOfMonth = new Date(y, m, 1).getTime();
        const endOfMonth = new Date(y, m + 1, 0, 23, 59, 59, 999).getTime();
        return tasks.filter(t => {
            const ts = t._logicalDate || getTaskLogicalDate(t);
            return ts >= startOfMonth && ts <= endOfMonth;
        });
    }

    // Removed seedDefaultDates logic since dates are now auto-generated by month.
    const _now = new Date();
    let viewYear = _now.getFullYear();
    let viewMonth = _now.getMonth(); // 0-indexed

    const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

    function generateMonthDates() {
        trackerDates = [];
        const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const targetDate = new Date(viewYear, viewMonth, day);
            const dateStr = `${daysOfWeek[targetDate.getDay()]} ${day}`;
            trackerDates.push({
                id: `date_${viewYear}_${viewMonth}_${day}`,
                dateStr: dateStr,
                order: day,
                timestamp: targetDate.getTime()
            });
        }

        // Update the label, tracker title, and disable Next Month button when at current month
        const label = document.getElementById('dateRangeLabel');
        if (label) {
            label.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
        }
        const monthTitle = document.getElementById('trackerMonthTitle');
        if (monthTitle) {
            monthTitle.textContent = MONTH_NAMES[viewMonth];
        }
        const nextBtn = document.getElementById('nextMonthBtn');
        if (nextBtn) {
            const today = new Date();
            const isAtOrAfterCurrentMonth = viewYear > today.getFullYear() || (viewYear === today.getFullYear() && viewMonth >= today.getMonth());
            nextBtn.disabled = isAtOrAfterCurrentMonth;
            nextBtn.style.opacity = isAtOrAfterCurrentMonth ? '0.4' : '';
            nextBtn.style.cursor = isAtOrAfterCurrentMonth ? 'not-allowed' : '';
            nextBtn.title = isAtOrAfterCurrentMonth ? 'Cannot navigate to future months' : 'Next Month';
        }

        // Reset day filter when month changes so no stale day stays selected
        selectedDayFilter = 'all';
        const dayFilterEl = document.getElementById('dayFilter');
        if (dayFilterEl) dayFilterEl.value = 'all';

        updateTrackerDropdowns();
        updateDayFilterDropdown();
        renderCalendarGrid();
    }

    generateMonthDates();

    // Listen to Database
    db.collection('tracker_members').orderBy('createdAt', 'asc').onSnapshot(snap => {
        trackerMembers = [];
        snap.forEach(doc => {
            trackerMembers.push({ id: doc.id, ...doc.data() });
        });
        updateTrackerDropdowns();
        updateMemberFilterDropdown();
        renderCalendarGrid();
        renderTrackerSummaryMetrics();
        renderComparisonChart();
        renderRecentLogs();
        renderWagesTable();
        renderMemberPaymentsSection();
    });

    // No tracker_dates listener; dates are generated in memory based on month selection

    db.collection('tracker_tasks').orderBy('createdAt', 'desc').onSnapshot(snap => {
        trackerTasks = [];
        snap.forEach(doc => {
            const data = doc.data();
            const t = { id: doc.id, ...data };
            t._logicalDate = getTaskLogicalDate(t);
            t._calculatedCost = getTaskCalculatedCost(t);
            trackerTasks.push(t);
        });
        populateMonthFilters();
        renderCalendarGrid();
        renderTrackerSummaryMetrics();
        renderComparisonChart();
        renderRecentLogs();
        renderWagesTable();
        renderMemberPaymentsSection();
    });

    db.collection('member_payment_totals').onSnapshot(snap => {
        memberPaymentTotalsById = {};
        snap.forEach(doc => {
            memberPaymentTotalsById[doc.id] = doc.data();
        });
        renderWagesTable();
        renderMemberPaymentsSection();
    }, err => {
        console.warn('member_payment_totals listener notice:', err);
    });

    db.collection('member_transactions').orderBy('createdAt', 'desc').onSnapshot(snap => {
        memberTransactions = [];
        snap.forEach(doc => {
            memberTransactions.push({ id: doc.id, ...doc.data() });
        });
        renderMemberPaymentsSection();
    }, err => {
        console.warn('member_transactions listener notice:', err);
    });

    // Populate dropdown fields
    function updateTrackerDropdowns() {
        const memberSelect = document.getElementById('taskMemberSelect');
        const dateSelect = document.getElementById('taskDateSelect');
        const paymentMemberSelect = document.getElementById('memberPaymentMemberSelect');
        if (memberSelect) {
            const prevVal = memberSelect.value;
            memberSelect.innerHTML = '<option value="">Select Member...</option>';
            trackerMembers.forEach(m => {
                const label = formatMemberOptionLabel(m, trackerMembers);
                memberSelect.innerHTML += `<option value="${escapeHtml(m.id)}" data-member-name="${escapeHtml(m.name)}">${escapeHtml(label)}</option>`;
            });
            if (prevVal && trackerMembers.some(m => m.id === prevVal)) {
                memberSelect.value = prevVal;
            }
        }
        if (dateSelect) {
            dateSelect.innerHTML = '<option value="">Select Date Row...</option>';
            trackerDates.forEach(d => {
                dateSelect.innerHTML += `<option value="${escapeHtml(d.dateStr)}">${escapeHtml(d.dateStr)}</option>`;
            });
        }
        if (paymentMemberSelect) {
            const prevPayId = selectedPaymentMemberId || paymentMemberSelect.value;
            paymentMemberSelect.innerHTML = '<option value="">Select Member...</option>';
            trackerMembers.forEach(m => {
                const label = formatMemberOptionLabel(m, trackerMembers);
                paymentMemberSelect.innerHTML += `<option value="${escapeHtml(m.id)}">${escapeHtml(label)}</option>`;
            });
            if (prevPayId && trackerMembers.some(m => m.id === prevPayId)) {
                paymentMemberSelect.value = prevPayId;
                selectedPaymentMemberId = prevPayId;
            } else if (trackerMembers.length > 0) {
                paymentMemberSelect.value = trackerMembers[0].id;
                selectedPaymentMemberId = trackerMembers[0].id;
            } else {
                selectedPaymentMemberId = '';
            }
        }
    }

    function updateDayFilterDropdown() {
        const filter = document.getElementById('dayFilter');
        if (!filter) return;
        
        const currentValue = filter.value;
        filter.innerHTML = '<option value="all">All Days</option>';
        trackerDates.forEach(d => {
            filter.innerHTML += `<option value="${d.dateStr}">${d.dateStr}</option>`;
        });
        
        filter.value = Array.from(filter.options).some(o => o.value === currentValue) ? currentValue : 'all';
        updateMemberFilterDropdown();
    }

    // Filter Triggers (state variables declared above generateMonthDates)

    function populateMonthFilters() {
        const wageFilter = document.getElementById('wagePeriodFilter');
        const wagesFilter = document.getElementById('wagesPeriodFilter');
        const compFilter = document.getElementById('comparisonPeriodFilter');
        
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        
        let optionsHtml = '<option value="all">All Time</option>';
        optionsHtml += `<option value="this_year">This Year (${currentYear})</option>`;
        
        // Collect unique months up to the current month (never render future month tabs prematurely)
        const loggedMonthsMap = new Map();
        let hasUpcomingTasks = false;
        trackerTasks.forEach(t => {
            if (t._logicalDate) {
                const dateObj = new Date(t._logicalDate);
                const y = dateObj.getFullYear();
                const m = dateObj.getMonth();
                if (y > currentYear || (y === currentYear && m > currentMonth)) {
                    hasUpcomingTasks = true;
                    return;
                }
                const key = `${y}-${m}`;
                if (!loggedMonthsMap.has(key)) {
                    loggedMonthsMap.set(key, { y, m, key, label: `${monthNames[m]} ${y}` });
                }
            }
        });

        // Convert map values to array and sort ascending chronologically (oldest to newest)
        const sortedLoggedMonths = Array.from(loggedMonthsMap.values()).sort((a, b) => {
            if (a.y !== b.y) return a.y - b.y;
            return a.m - b.m;
        });

        sortedLoggedMonths.forEach(item => {
            optionsHtml += `<option value="${item.key}">${item.label}</option>`;
        });

        if (hasUpcomingTasks) {
            optionsHtml += '<option value="upcoming">Upcoming / Scheduled</option>';
        }
        
        const prevWageVal = wageFilter ? wageFilter.value : selectedWagePeriodFilter;
        const prevWagesVal = wagesFilter ? wagesFilter.value : selectedWagesDashboardPeriodFilter;
        const prevCompVal = compFilter ? compFilter.value : selectedComparisonPeriodFilter;

        if (wageFilter) wageFilter.innerHTML = optionsHtml;
        if (wagesFilter) wagesFilter.innerHTML = optionsHtml;
        if (compFilter) compFilter.innerHTML = optionsHtml;
        
        const currentMonthKey = `${currentYear}-${currentMonth}`;
        const hasCurrentMonthInLogged = loggedMonthsMap.has(currentMonthKey);
        const validKeys = ['all', 'this_year', ...sortedLoggedMonths.map(i => i.key), ...(hasUpcomingTasks ? ['upcoming'] : [])];

        if (wageFilter) {
            if (validKeys.includes(prevWageVal)) {
                wageFilter.value = prevWageVal;
            } else if (hasCurrentMonthInLogged) {
                wageFilter.value = currentMonthKey;
            } else if (sortedLoggedMonths.length > 0) {
                wageFilter.value = sortedLoggedMonths[sortedLoggedMonths.length - 1].key;
            } else {
                wageFilter.value = 'all';
            }
            selectedWagePeriodFilter = wageFilter.value;
        }

        if (wagesFilter) {
            if (validKeys.includes(prevWagesVal)) {
                wagesFilter.value = prevWagesVal;
            } else if (hasCurrentMonthInLogged) {
                wagesFilter.value = currentMonthKey;
            } else if (sortedLoggedMonths.length > 0) {
                wagesFilter.value = sortedLoggedMonths[sortedLoggedMonths.length - 1].key;
            } else {
                wagesFilter.value = 'all';
            }
            selectedWagesDashboardPeriodFilter = wagesFilter.value;
        }

        if (compFilter) {
            if (validKeys.includes(prevCompVal)) {
                compFilter.value = prevCompVal;
            } else if (hasCurrentMonthInLogged) {
                compFilter.value = currentMonthKey;
            } else if (sortedLoggedMonths.length > 0) {
                compFilter.value = sortedLoggedMonths[sortedLoggedMonths.length - 1].key;
            } else {
                compFilter.value = 'all';
            }
            selectedComparisonPeriodFilter = compFilter.value;
        }
    }
    populateMonthFilters();

    function updateMemberFilterDropdown() {
        const filter = document.getElementById('memberFilter');
        const wagesMemberFilter = document.getElementById('wagesMemberFilter');
        
        let optionsHtml = '<option value="all">All Members</option>';
        trackerMembers.forEach(m => {
            const label = formatMemberOptionLabel(m, trackerMembers);
            optionsHtml += `<option value="${escapeHtml(m.id)}">${escapeHtml(label)}</option>`;
        });

        if (filter) {
            const currentValue = filter.value;
            filter.innerHTML = optionsHtml;
            filter.value = Array.from(filter.options).some(o => o.value === currentValue) ? currentValue : 'all';
            selectedMemberFilter = filter.value;
        }

        if (wagesMemberFilter) {
            const currentValue = wagesMemberFilter.value;
            wagesMemberFilter.innerHTML = optionsHtml;
            wagesMemberFilter.value = Array.from(wagesMemberFilter.options).some(o => o.value === currentValue) ? currentValue : 'all';
            selectedWagesDashboardMemberFilter = wagesMemberFilter.value;
        }
    }

    const dayFilter = document.getElementById('dayFilter');
    if (dayFilter) {
        dayFilter.addEventListener('change', (e) => {
            selectedDayFilter = e.target.value;
            renderCalendarGrid();
            renderTrackerSummaryMetrics();
            renderComparisonChart();
            renderRecentLogs();
        });
    }

    const memberFilter = document.getElementById('memberFilter');
    if (memberFilter) {
        memberFilter.addEventListener('change', (e) => {
            selectedMemberFilter = e.target.value;
            renderCalendarGrid();
            renderTrackerSummaryMetrics();
            renderComparisonChart();
            renderRecentLogs();
        });
    }

    const wagePeriodFilter = document.getElementById('wagePeriodFilter');
    if (wagePeriodFilter) {
        wagePeriodFilter.addEventListener('change', (e) => {
            selectedWagePeriodFilter = e.target.value;
            renderTrackerSummaryMetrics();
            renderRecentLogs();
        });
    }

    const comparisonPeriodFilter = document.getElementById('comparisonPeriodFilter');
    if (comparisonPeriodFilter) {
        comparisonPeriodFilter.addEventListener('change', (e) => {
            selectedComparisonPeriodFilter = e.target.value;
            renderComparisonChart();
        });
    }

    const wagesMemberFilter = document.getElementById('wagesMemberFilter');
    if (wagesMemberFilter) {
        wagesMemberFilter.addEventListener('change', (e) => {
            selectedWagesDashboardMemberFilter = e.target.value;
            renderWagesTable();
        });
    }

    const wagesPeriodFilter = document.getElementById('wagesPeriodFilter');
    if (wagesPeriodFilter) {
        wagesPeriodFilter.addEventListener('change', (e) => {
            selectedWagesDashboardPeriodFilter = e.target.value;
            renderWagesTable();
        });
    }

    const wagesHideZeroToggle = document.getElementById('wagesHideZeroToggle');
    if (wagesHideZeroToggle) {
        wagesHideZeroToggle.addEventListener('change', () => {
            renderWagesTable();
        });
    }

    // Month Navigation Buttons
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', () => {
            viewMonth -= 1;
            if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
            generateMonthDates();
        });
    }

    const nextMonthBtn = document.getElementById('nextMonthBtn');
    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', () => {
            const today = new Date();
            let nextM = viewMonth + 1;
            let nextY = viewYear;
            if (nextM > 11) { nextM = 0; nextY += 1; }
            if (nextY > today.getFullYear() || (nextY === today.getFullYear() && nextM > today.getMonth())) {
                return;
            }
            viewMonth = nextM;
            viewYear = nextY;
            generateMonthDates();
        });
    }

    const currentMonthBtn = document.getElementById('currentMonthBtn');
    if (currentMonthBtn) {
        currentMonthBtn.addEventListener('click', () => {
            const today = new Date();
            viewYear = today.getFullYear();
            viewMonth = today.getMonth();
            generateMonthDates();
        });
    }

    // Render Grid (NeatCrew Two-Axis Pinned Member/Date Matrix)
    const PASTEL_AVATAR_PALETTE = [
        { bg: '#E4D5F7', text: '#5D3594' }, // Lilac
        { bg: '#CFE3F7', text: '#1E588A' }, // Soft Blue
        { bg: '#C4EBE1', text: '#146E56' }, // Mint
        { bg: '#FDE4C3', text: '#8D5613' }, // Warm Peach
        { bg: '#FCD7E2', text: '#9B264E' }, // Soft Pink
        { bg: '#D3EBD7', text: '#21683E' }, // Sage Green
        { bg: '#E8E2D8', text: '#5C5144' }, // Warm Stone
        { bg: '#DFE7FB', text: '#2E4C94' }  // Periwinkle
    ];

    function renderCalendarGrid() {
        const headerRow = document.getElementById('gridHeaderRow');
        const gridBody = document.getElementById('gridBody');
        if (!headerRow || !gridBody) return;

        // Pinned DATE corner header
        headerRow.innerHTML = '<th>DATE</th>';

        const visibleMembers = selectedMemberFilter === 'all'
            ? trackerMembers
            : trackerMembers.filter(m => m.id === selectedMemberFilter || m.name === selectedMemberFilter);
        
        // Member header columns (using worksync-theme.css .member-header-card styling)
        visibleMembers.forEach((m) => {
            const displayLabel = getMemberDisplayNameById(m.id, trackerMembers, m.name);

            headerRow.innerHTML += `
                <th data-member-id="${escapeHtml(m.id)}">
                    <div class="member-header-card">
                        <div style="font-weight: 600; color: var(--text-primary); font-size: 0.85rem;" title="${escapeHtml(displayLabel)}">${escapeHtml(displayLabel)}</div>
                        ${m.role ? `<div style="font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase;">${escapeHtml(m.role)}</div>` : ''}
                        ${window.isSuperAdmin ? `
                            <button class="btn-delete-member" onclick="deleteMember('${escapeHtml(m.id)}', '${escapeHtml(m.name)}')" title="Delete Member" aria-label="Delete ${escapeHtml(m.name)}">&times;</button>
                        ` : ''}
                    </div>
                </th>
            `;
        });

        // Rows
        gridBody.innerHTML = '';
        const filteredDates = selectedDayFilter === 'all' 
            ? trackerDates 
            : trackerDates.filter(d => d.dateStr === selectedDayFilter);

        if (filteredDates.length === 0) {
            gridBody.innerHTML = `<tr><td colspan="${visibleMembers.length + 1}" style="text-align:center;padding:3rem;color:var(--text-secondary);">No dates match the current filter.</td></tr>`;
            return;
        }

        const gridFragment = document.createDocumentFragment();
        const searchQuery = (window.trackerSearchQuery || '').trim().toLowerCase();

        filteredDates.forEach(date => {
            const tr = document.createElement('tr');
            
            // Pinned Date Rail Cell (Weekday on top, Day number underneath)
            const parts = (date.dateStr || '').split(' ');
            const weekday = parts[0] || '';
            const dayNum = parts[1] || '';

            tr.innerHTML = `
                <td class="date-row-header">
                    ${escapeHtml(weekday)}
                    <span>${escapeHtml(dayNum)}</span>
                </td>
            `;

            // Cells for each team member
            visibleMembers.forEach(member => {
                const td = document.createElement('td');
                const matchingTasks = trackerTasks.filter(t => {
                    const res = resolveTaskMemberId(t, trackerMembers);
                    if (res.status !== 'matched' || res.memberId !== member.id) return false;

                    if (t._logicalDate) {
                        const ld = new Date(t._logicalDate);
                        return ld.getFullYear() === viewYear && ld.getMonth() === viewMonth && ld.getDate() === date.order;
                    }

                    const tDate = (t.dateStr || '').trim().toLowerCase();
                    const gDate = (date.dateStr || '').trim().toLowerCase();
                    return tDate === gDate;
                });

                let cellContentHtml = '<div class="task-cell-inner">';
                
                // Render Stacked Task Cards (row naturally expands to fit them)
                if (matchingTasks.length > 0) {
                    matchingTasks.forEach(task => {
                        const normStatus = (task.status || 'completed').toLowerCase();
                        const isHighlighted = searchQuery && (
                            (task.name || '').toLowerCase().includes(searchQuery) ||
                            (task.memberName || '').toLowerCase().includes(searchQuery)
                        );
                        cellContentHtml += `
                            <div class="task-card-item ${normStatus}${isHighlighted ? ' highlighted-search' : ''}" 
                                 onclick="startEditTask('${escapeHtml(task.id)}')"
                                 tabindex="0"
                                 role="button"
                                 aria-label="${escapeHtml(task.name)}, ${task.hours || 0} hours, ${normStatus}">
                                <div class="task-card-title">${escapeHtml(task.name)}</div>
                                <div class="task-card-meta">
                                    <span>${task.hours || 0}h</span>
                                    <span class="task-status-badge ${normStatus}">${normStatus.replace('-', ' ')}</span>
                                </div>
                            </div>
                        `;
                    });
                }
                
                // Subtle centered '+' control matching worksync-theme.css
                cellContentHtml += `
                    <button class="btn-add-task-cell"
                            onclick="openAddTaskPopup('${escapeHtml(member.name)}', '${escapeHtml(date.dateStr)}', '${escapeHtml(member.id)}')"
                            aria-label="Add task for ${escapeHtml(member.name)} on ${escapeHtml(date.dateStr)}"
                            title="Log task">+</button>
                `;

                cellContentHtml += '</div>';

                td.innerHTML = cellContentHtml;
                tr.appendChild(td);
            });

            gridFragment.appendChild(tr);
        });

        if (gridBody) gridBody.appendChild(gridFragment);
        
        // Sync scroll indicators
        if (typeof updateHorizontalScrollIndicator === 'function') {
            updateHorizontalScrollIndicator();
        }
    }

    // Member updaters
    window.updateMemberName = async (id, newName) => {
        if (!newName.trim()) return;
        try {
            await db.collection('tracker_members').doc(id).update({ name: newName.trim() });
            showToast('Member Updated', 'Name saved successfully.', 'success');
        } catch (e) {
            showToast('Error', 'Failed to update member name.', 'danger');
        }
    };

    window.updateMemberRole = async (id, newRole) => {
        if (!newRole.trim()) return;
        try {
            await db.collection('tracker_members').doc(id).update({ role: newRole.trim() });
            showToast('Member Updated', 'Role saved successfully.', 'success');
        } catch (e) {
            showToast('Error', 'Failed to update member role.', 'danger');
        }
    };

    // Render Top Summary Metrics in Task Tracker (driven by Wage Period, Day, and Member filters)
    function renderTrackerSummaryMetrics() {
        let filteredTasks = trackerTasks;

        if (selectedDayFilter !== 'all') {
            const dayMatch = selectedDayFilter.match(/\d+/);
            if (dayMatch) {
                const targetKey = formatLocalIsoDate(viewYear, viewMonth, parseInt(dayMatch[0], 10));
                filteredTasks = filteredTasks.filter(t => getTaskLocalDateKey(t) === targetKey);
            }
        }
        if (selectedMemberFilter !== 'all') {
            filteredTasks = filteredTasks.filter(t => {
                const res = resolveTaskMemberId(t, trackerMembers);
                return (res.status === 'matched' && res.memberId === selectedMemberFilter) || t.memberName === selectedMemberFilter;
            });
        }
        filteredTasks = filterTasksByPeriod(filteredTasks, selectedWagePeriodFilter);

        const dedupedTasks = deduplicateTrackerTasks(filteredTasks);
        const wageEntries = buildWageEntries(dedupedTasks);

        let sumHours = 0;
        let sumWages = 0;
        const doneCount = dedupedTasks.length;
        dedupedTasks.forEach(t => {
            sumHours += parseFloat(t.hours) || 0;
        });
        wageEntries.forEach(entry => {
            sumWages += entry.effectiveCost;
        });

        const totalHoursVal = document.getElementById('trackerTotalHours');
        const totalWagesVal = document.getElementById('trackerTotalWages');
        const tasksDoneVal = document.getElementById('trackerTasksDone');
        const headerTotalHours = document.getElementById('headerTotalHours');
        const headerTasksDone = document.getElementById('headerTasksDone');

        if (totalHoursVal) totalHoursVal.textContent = sumHours.toFixed(1);
        if (totalWagesVal) totalWagesVal.textContent = sumWages;
        if (tasksDoneVal) tasksDoneVal.textContent = doneCount;
        if (headerTotalHours) headerTotalHours.textContent = sumHours.toFixed(1);
        if (headerTasksDone) headerTasksDone.textContent = doneCount;
    }

    // Render Workload Comparison
    function renderComparisonChart() {
        const list = document.getElementById('comparisonList');
        if (!list) return;
        list.innerHTML = '';

        // Calculate hours and wages keyed by tracker_members doc ID
        const totals = {};
        const wageTotals = {};
        trackerMembers.forEach(m => { 
            totals[m.id] = 0; 
            wageTotals[m.id] = 0;
        });

        let filteredTasks = trackerTasks;

        if (selectedDayFilter !== 'all') {
            const dayMatch = selectedDayFilter.match(/\d+/);
            if (dayMatch) {
                const targetKey = formatLocalIsoDate(viewYear, viewMonth, parseInt(dayMatch[0], 10));
                filteredTasks = filteredTasks.filter(t => getTaskLocalDateKey(t) === targetKey);
            }
        }
        if (selectedMemberFilter !== 'all') {
            filteredTasks = filteredTasks.filter(t => {
                const res = resolveTaskMemberId(t, trackerMembers);
                return (res.status === 'matched' && res.memberId === selectedMemberFilter) || t.memberName === selectedMemberFilter;
            });
        }
        filteredTasks = filterTasksByPeriod(filteredTasks, selectedComparisonPeriodFilter);

        const dedupedTasks = deduplicateTrackerTasks(filteredTasks);
        const wageEntries = buildWageEntries(dedupedTasks);

        dedupedTasks.forEach(task => {
            const res = resolveTaskMemberId(task, trackerMembers);
            if (res.status === 'matched' && totals[res.memberId] !== undefined) {
                totals[res.memberId] += parseFloat(task.hours) || 0;
            }
        });

        wageEntries.forEach(entry => {
            if (entry.resolvedMemberId && wageTotals[entry.resolvedMemberId] !== undefined) {
                wageTotals[entry.resolvedMemberId] += entry.effectiveCost;
            }
        });

        // Sort members
        const sorted = trackerMembers.map(m => ({
            id: m.id,
            name: getMemberDisplayNameById(m.id, trackerMembers, m.name),
            hours: totals[m.id] || 0,
            wages: wageTotals[m.id] || 0
        })).sort((a, b) => b.hours - a.hours);

        const maxHours = Math.max(...sorted.map(s => s.hours), 1);

        if (sorted.length === 0 || maxHours === 0) {
            list.innerHTML = '<div style="font-size:0.85rem;color:var(--text-secondary);text-align:center;">No logs recorded to compute comparison.</div>';
            return;
        }

        sorted.forEach(item => {
            const pct = Math.round((item.hours / maxHours) * 100);
            const row = document.createElement('div');
            row.className = 'comparison-row';
            row.innerHTML = `
                <div class="comparison-name">${escapeHtml(item.name)}</div>
                <div class="comparison-bar-wrapper">
                    <div class="comparison-bar-fill" style="width: ${pct}%;"></div>
                </div>
                <div class="comparison-value">${item.hours.toFixed(1)}h</div>
            `;
            list.appendChild(row);
        });
    }

    // Render Recent Logs table
    function renderRecentLogs() {
        const body = document.getElementById('recentLogsBody');
        if (!body) return;
        body.innerHTML = '';

        let filteredTasks = trackerTasks;

        if (selectedDayFilter !== 'all') {
            const dayMatch = selectedDayFilter.match(/\d+/);
            if (dayMatch) {
                const targetKey = formatLocalIsoDate(viewYear, viewMonth, parseInt(dayMatch[0], 10));
                filteredTasks = filteredTasks.filter(t => getTaskLocalDateKey(t) === targetKey);
            }
        }
        if (selectedMemberFilter !== 'all') {
            filteredTasks = filteredTasks.filter(t => {
                const res = resolveTaskMemberId(t, trackerMembers);
                return (res.status === 'matched' && res.memberId === selectedMemberFilter) || t.memberName === selectedMemberFilter;
            });
        }
        filteredTasks = filterTasksByPeriod(filteredTasks, selectedWagePeriodFilter);
        filteredTasks = deduplicateTrackerTasks(filteredTasks);

        // Sort chronologically (newest first for recent logs)
        filteredTasks.sort((a, b) => b._logicalDate - a._logicalDate);

        if (filteredTasks.length === 0) {
            body.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:1rem;">No task logs saved.</td></tr>';
            return;
        }

        // Limit to 5 logs
        filteredTasks.slice(0, 5).forEach(task => {
            const tr = document.createElement('tr');
            const statusText = (task.status || 'completed').toLowerCase();
            const res = resolveTaskMemberId(task, trackerMembers);
            const displayMember = res.status === 'matched'
                ? getMemberDisplayNameById(res.memberId, trackerMembers, task.memberName)
                : task.memberName;
            tr.innerHTML = `
                <td>${escapeHtml(task.dateStr)}</td>
                <td style="font-weight:600;">${escapeHtml(task.name)}</td>
                <td>${escapeHtml(displayMember)}</td>
                <td><span class="task-status-badge ${statusText}">${statusText.replace('-', ' ')}</span></td>
                <td style="font-weight:700;color:var(--primary-color);">${task.hours || 0}h</td>
                <td style="font-weight:700;color:var(--accent-color);">₹${task._calculatedCost}</td>
            `;
            body.appendChild(tr);
        });
    }

    // Assign an ambiguous name-only task to a specific tracker_members document ID (never bulk-guess)
    window.assignAmbiguousTaskMember = async (taskId, memberId) => {
        if (!window.isSuperAdmin) {
            showToast('Permission Denied', 'Only Super Admins can assign ambiguous work records.', 'danger');
            return;
        }
        const member = trackerMembers.find(m => m.id === memberId);
        if (!taskId || !member) {
            showToast('Select Owner', 'Please choose a specific team member.', 'danger');
            return;
        }
        try {
            await db.collection('tracker_tasks').doc(taskId).update({
                memberId: member.id,
                memberName: member.name,
                updatedAt: Date.now()
            });
            showToast('Owner Assigned', `Assigned record to ${formatMemberOptionLabel(member, trackerMembers)}.`, 'success');
        } catch (err) {
            console.error(err);
            showToast('Error', 'Failed to assign work record.', 'danger');
        }
    };

    // Render Dedicated Wages Table
    function renderWagesTable() {
        const body = document.getElementById('wagesBody');
        const allTimeBody = document.getElementById('wagesAllTimeBody');
        const ambiguousNotice = document.getElementById('wagesAmbiguousNotice');
        const detailsBody = document.getElementById('wagesDetailsBody');
        const totalDisplay = document.getElementById('wagesTotalDisplay');
        const period1Display = document.getElementById('period1-salary');
        const period2Display = document.getElementById('period2-salary');
        const prodDisplay = document.getElementById('wagesProductionDisplay');
        const delDisplay = document.getElementById('wagesDeliveryDisplay');
        const meetDisplay = document.getElementById('wagesMeetingDisplay');
        const tasksDisplay = document.getElementById('wagesTasksDisplay');
        const hoursDisplay = document.getElementById('wagesHoursDisplay');
        const hideZeroToggle = document.getElementById('wagesHideZeroToggle');
        const hideZeroEntries = hideZeroToggle ? hideZeroToggle.checked : true;

        if (!body) return;
        body.innerHTML = '';
        if (allTimeBody) allTimeBody.innerHTML = '';
        if (detailsBody) detailsBody.innerHTML = '';

        // Valid wage categories (includes 'others' - shown with ₹0 wage when Hide ₹0 entries is unchecked)
        const VALID_CATEGORIES = ['production', 'delivery', 'meeting', 'others'];

        // Render All-Time Earned, Paid & Due table (keyed by tracker_members document ID)
        if (allTimeBody) {
            if (trackerMembers.length === 0) {
                allTimeBody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-secondary);padding:1rem;">No team members found.</td></tr>';
            } else {
                const allTimeRows = trackerMembers.map(m => {
                    const stats = computeMemberBalancesPaise(m.id, trackerTasks, trackerMembers, memberPaymentTotalsById);
                    return {
                        id: m.id,
                        name: getMemberDisplayNameById(m.id, trackerMembers, m.name),
                        ...stats
                    };
                }).sort((a, b) => b.wagesDuePaise - a.wagesDuePaise);

                const allTimeFrag = document.createDocumentFragment();
                allTimeRows.forEach(row => {
                    const tr = document.createElement('tr');
                    const isCredit = row.wagesDuePaise < 0;
                    const dueColor = isCredit ? '#38bdf8' : (row.wagesDuePaise > 0 ? 'var(--accent-color)' : 'var(--text-secondary)');
                    const dueDisplay = isCredit
                        ? `${formatRupeesFromPaise(row.wagesDuePaise)} <span style="font-size:0.72rem;padding:2px 6px;border-radius:10px;background:rgba(56,189,248,0.15);color:#38bdf8;">Credit</span>`
                        : formatRupeesFromPaise(row.wagesDuePaise);
                    tr.innerHTML = `
                        <td style="font-weight:600;">${escapeHtml(row.name)}</td>
                        <td>${formatRupeesFromPaise(row.earnedPaise)}</td>
                        <td>${formatRupeesFromPaise(row.totalWagesPaidPaise)}</td>
                        <td style="font-weight:700;color:${dueColor};">${dueDisplay}</td>
                    `;
                    allTimeFrag.appendChild(tr);
                });
                allTimeBody.appendChild(allTimeFrag);
            }
        }

        // Check for ambiguous name-only work records
        const ambiguousTasks = trackerTasks.filter(t => resolveTaskMemberId(t, trackerMembers).status === 'ambiguous');
        if (ambiguousNotice) {
            if (ambiguousTasks.length > 0) {
                ambiguousNotice.style.display = 'block';
                ambiguousNotice.innerHTML = `<strong>${ambiguousTasks.length} ambiguous legacy task record(s)</strong> match multiple members by display name and are excluded from individual settlements. Open <strong>Member Payments</strong> to identify the owner for each record individually.`;
            } else {
                ambiguousNotice.style.display = 'none';
                ambiguousNotice.innerHTML = '';
            }
        }

        // 1. Filter to valid categories + period, then deduplicate and aggregate daily production hours
        let periodFilteredTasks = trackerTasks.filter(t => VALID_CATEGORIES.includes((t.wageCategory || '').toLowerCase()));
        periodFilteredTasks = filterTasksByPeriod(periodFilteredTasks, selectedWagesDashboardPeriodFilter);

        let allWageEntries = buildWageEntries(periodFilteredTasks);
        if (hideZeroEntries) {
            allWageEntries = allWageEntries.filter(entry => entry.effectiveCost > 0);
        }

        // 2. Accumulate period summary comparison for ALL members keyed by tracker_members doc ID
        const memberWages = {};
        trackerMembers.forEach(m => {
            memberWages[m.id] = {
                id: m.id,
                name: getMemberDisplayNameById(m.id, trackerMembers, m.name),
                tasks: 0,
                total: 0
            };
        });

        allWageEntries.forEach(entry => {
            if (entry.resolvedMemberId && memberWages[entry.resolvedMemberId] !== undefined) {
                memberWages[entry.resolvedMemberId].tasks += 1;
                memberWages[entry.resolvedMemberId].total += entry.effectiveCost;
            }
        });

        // 3. Filter by Member ONLY for metrics cards and detailed log table
        let detailEntries = allWageEntries;
        if (selectedWagesDashboardMemberFilter !== 'all') {
            detailEntries = detailEntries.filter(e => e.resolvedMemberId === selectedWagesDashboardMemberFilter || e.rawMemberName === selectedWagesDashboardMemberFilter);
        }

        let grandTotal = 0;
        let period1Total = 0;
        let period2Total = 0;
        let productionTotal = 0;
        let deliveryTotal = 0;
        let meetingTotal = 0;
        let totalHours = 0;
        const totalTasksCount = detailEntries.length;

        // Sort by logical calendar date descending (newest first)
        const sortedDetailEntries = [...detailEntries].sort((a, b) => {
            return (b._logicalDate || 0) - (a._logicalDate || 0);
        });

        const detailsFragment = document.createDocumentFragment();

        sortedDetailEntries.forEach(entry => {
            const cost = entry.effectiveCost;

            if (entry.wageCategory === 'production') productionTotal += cost;
            else if (entry.wageCategory === 'delivery') deliveryTotal += cost;
            else if (entry.wageCategory === 'meeting') meetingTotal += cost;

            grandTotal += cost;
            totalHours += entry.hours || 0;

            const dayNum = entry._logicalDate ? new Date(entry._logicalDate).getDate() : 1;
            if (dayNum >= 1 && dayNum <= 15) {
                period1Total += cost;
            } else {
                period2Total += cost;
            }

            // Detailed row rendering (read-only status badge — new wage disbursements use Member Payments)
            if (detailsBody) {
                const tr = document.createElement('tr');
                const payStatus = entry.paymentStatus || 'pending';
                const isPaid = payStatus === 'paid';
                const isAmbiguous = entry.resolutionStatus === 'ambiguous';
                const badgeStyle = isPaid
                    ? `background:rgba(45,212,191,0.15);color:#2dd4bf;border:1px solid rgba(45,212,191,0.4);`
                    : (isAmbiguous
                        ? `background:rgba(244,63,94,0.15);color:#f43f5e;border:1px solid rgba(244,63,94,0.4);`
                        : `background:rgba(148,163,184,0.12);color:var(--text-secondary);border:1px solid var(--border-color);`);
                const statusLabel = isPaid ? '✓ Historical Paid' : (isAmbiguous ? '⚠ Ambiguous Owner' : 'Via Member Payments');

                tr.innerHTML = `
                    <td style="color:var(--text-secondary);font-size:0.85rem;white-space:nowrap;">${escapeHtml(entry.dateStr)}</td>
                    <td style="font-weight:600;">${escapeHtml(entry.memberName)}</td>
                    <td><span style="text-transform:capitalize;background:rgba(148,163,184,0.1);padding:2px 8px;border-radius:4px;font-size:0.8rem;">${escapeHtml(entry.wageCategory)}</span></td>
                    <td style="color:var(--text-secondary);font-size:0.82rem;">${escapeHtml(entry.breakdown)}</td>
                    <td style="font-weight:700;color:var(--accent-color);">₹${cost.toFixed(2)}</td>
                    <td><span style="padding:3px 10px;border-radius:12px;font-size:0.75rem;font-weight:600;letter-spacing:0.3px;${badgeStyle}">${statusLabel}</span></td>
                `;
                detailsFragment.appendChild(tr);
            }
        });
        
        if (detailsBody) detailsBody.appendChild(detailsFragment);

        // Update displays (Total Wages always equals 1st-15th + 16th-End)
        if (totalDisplay) totalDisplay.textContent = `₹${grandTotal.toFixed(2)}`;
        if (period1Display) period1Display.textContent = `₹${period1Total.toFixed(2)}`;
        if (period2Display) period2Display.textContent = `₹${period2Total.toFixed(2)}`;
        if (prodDisplay) prodDisplay.textContent = `₹${productionTotal.toFixed(2)}`;
        if (delDisplay) delDisplay.textContent = `₹${deliveryTotal.toFixed(2)}`;
        if (meetDisplay) meetDisplay.textContent = `₹${meetingTotal.toFixed(2)}`;
        if (tasksDisplay) tasksDisplay.textContent = totalTasksCount;
        if (hoursDisplay) hoursDisplay.textContent = `${totalHours.toFixed(1)}h`;

        // Render Summary Comparison table
        const sortedMembers = Object.values(memberWages)
            .filter(m => m.total > 0 || m.tasks > 0)
            .sort((a, b) => b.total - a.total);

        if (sortedMembers.length === 0) {
            body.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--text-secondary);padding:1rem;">No wages recorded for this period.</td></tr>';
            if (detailsBody && sortedDetailEntries.length === 0) {
                detailsBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:1rem;">No detailed records found.</td></tr>';
            }
            return;
        }

        const summaryFragment = document.createDocumentFragment();

        sortedMembers.forEach(member => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight:600;">${escapeHtml(member.name)}</td>
                <td>${member.tasks} tasks</td>
                <td style="font-weight:700;color:var(--accent-color);">₹${member.total.toFixed(2)}</td>
            `;
            summaryFragment.appendChild(tr);
        });
        
        if (body) body.appendChild(summaryFragment);

        if (sortedDetailEntries.length === 0 && detailsBody) {
            detailsBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:1rem;">No detailed records found for this member/period.</td></tr>';
        }
    }

    // =========================================================================
    // MEMBER PAYMENTS SECTION CONTROLLER
    // =========================================================================
    function generateDraftTransactionId() {
        try {
            return db.collection('member_transactions').doc().id;
        } catch (e) {
            return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        }
    }

    function updateMemberPaymentsAccessUI() {
        const recordCard = document.getElementById('mpRecordCard');
        const form = document.getElementById('memberPaymentForm');
        const readOnlyNotice = document.getElementById('mpReadOnlyNotice');
        const readOnlyBadge = document.getElementById('mpReadOnlyBadge');
        const submitBtn = document.getElementById('mpSubmitBtn');
        const canRecord = Boolean(window.isSuperAdmin);
        if (recordCard) recordCard.style.display = canRecord ? 'block' : 'none';
        if (readOnlyNotice) readOnlyNotice.style.display = 'none';
        if (readOnlyBadge) readOnlyBadge.style.display = canRecord ? 'none' : 'inline-block';
        if (form) {
            Array.from(form.elements).forEach(el => {
                if (el && el.id) el.disabled = !canRecord;
            });
        }
        if (submitBtn) {
            submitBtn.style.display = canRecord ? 'inline-flex' : 'none';
        }
    }

    const mpKindMeta = {
        wagePayment: { label: 'Wage Paid', effect: 'Reduces Wages Due', categoryGroup: 'wages' },
        loan: { label: 'Member Lent Money', effect: 'Increases Loan Due', categoryGroup: 'loans' },
        loanPayment: { label: 'Loan Repaid', effect: 'Reduces Loan Due', categoryGroup: 'loans' },
        expense: { label: 'Expense Logged', effect: 'Expense', categoryGroup: 'expenses' },
        expensePayment: { label: 'Expense Reimbursed', effect: 'Reduces Expenses Due', categoryGroup: 'expenses' },
        reversal: { label: 'Linked Reversal', effect: 'Reverses Receipt', categoryGroup: 'reversals' },
        historicalWagePaid: { label: 'Historical Paid Task', effect: 'Settled via Task Flag', categoryGroup: 'wages' }
    };

    let mpHistoryLimit = 15;
    let draftSettlementModalTxId = '';

    function getMemberAvailableDuePaise(memberId, kind) {
        if (!memberId) return 0;
        const bal = computeMemberBalancesPaise(memberId, trackerTasks, trackerMembers, memberPaymentTotalsById);
        if (kind === 'wagePayment') return Math.max(0, bal.wagesDuePaise);
        if (kind === 'expensePayment') return Math.max(0, bal.expensesDuePaise);
        if (kind === 'loanPayment') return Math.max(0, bal.loansDuePaise);
        return 0;
    }

    function populateMemberTaskDropdown(selectEl, memberId) {
        if (!selectEl) return;
        const prev = selectEl.value;
        selectEl.innerHTML = '<option value="">None</option>';
        if (!memberId) return;
        const memberTasks = trackerTasks
            .filter(t => {
                const res = resolveTaskMemberId(t, trackerMembers);
                return res.status === 'matched' && res.memberId === memberId;
            })
            .slice(0, 30);
        memberTasks.forEach(t => {
            selectEl.innerHTML += `<option value="${escapeHtml(t.id)}">${escapeHtml(t.dateStr)} — ${escapeHtml(t.name || t.wageCategory)}</option>`;
        });
        if (prev && Array.from(selectEl.options).some(o => o.value === prev)) selectEl.value = prev;
    }

    function buildSettlementPreviewText({ memberId, kind, amountPaise, payer = 'member', businessPaidPaise = 0, targetItemId = '' }) {
        if (!memberId) return 'Select a member to preview balance changes.';
        const bal = computeMemberBalancesPaise(memberId, trackerTasks, trackerMembers, memberPaymentTotalsById);
        if (kind === 'wagePayment' || kind === 'expensePayment' || kind === 'loanPayment') {
            const cat = kind === 'wagePayment' ? 'wage' : (kind === 'expensePayment' ? 'expense' : 'loan');
            const before = kind === 'wagePayment' ? bal.wagesDuePaise : (kind === 'expensePayment' ? bal.expensesDuePaise : bal.loansDuePaise);
            const after = before - amountPaise;
            const openItems = computeOpenSettlementItems(memberId, cat, trackerTasks, trackerMembers, memberTransactions);
            let allocHtml = '';
            if (amountPaise > 0 && amountPaise <= before) {
                try {
                    const res = allocatePaymentOldestFirst(openItems, amountPaise, targetItemId);
                    if (res.allocations.length > 0) {
                        const listStr = res.allocations.slice(0, 4).map(a => `${escapeHtml(a.dateLabel || a.workDate)}: ${escapeHtml(a.description)} (${formatRupeesFromPaise(a.amountPaise)})`).join('; ');
                        const moreStr = res.allocations.length > 4 ? ` + ${res.allocations.length - 4} more item(s)` : '';
                        allocHtml = `<div style="margin-top:0.35rem;opacity:0.9;"><strong>Clears (oldest first):</strong> ${listStr}${moreStr}</div>`;
                    }
                } catch (e) {
                    allocHtml = `<div style="margin-top:0.35rem;color:#b91c1c;">${escapeHtml(e.message)}</div>`;
                }
            } else if (amountPaise > before) {
                allocHtml = `<div style="margin-top:0.35rem;color:#b91c1c;">Amount exceeds current ${cat} due (${formatRupeesFromPaise(Math.max(0, before))}).</div>`;
            }
            return `<div><strong>Before:</strong> ${formatRupeesFromPaise(before)} &nbsp;|&nbsp; <strong>Deduction:</strong> ${formatRupeesFromPaise(amountPaise)} &nbsp;|&nbsp; <strong>Remaining Due:</strong> ${formatRupeesFromPaise(after)}</div>${allocHtml}`;
        }
        if (kind === 'expense') {
            if (payer === 'business_cash' || payer === 'existing_loan') {
                return `<strong>Cost Only:</strong> ${formatRupeesFromPaise(amountPaise)} paid via ${payer === 'business_cash' ? 'Business Cash' : 'Existing Loan'}. Reimbursement due stays <strong>${formatRupeesFromPaise(bal.expensesDuePaise)}</strong>.`;
            }
            if (payer === 'mixed') {
                return `<strong>Mixed Expense:</strong> Member reimbursable <strong>+${formatRupeesFromPaise(amountPaise)}</strong> + Business portion <strong>${formatRupeesFromPaise(businessPaidPaise)}</strong> &rarr; New Expenses Due: <strong>${formatRupeesFromPaise(bal.expensesDuePaise + amountPaise)}</strong>.`;
            }
            return `<strong>Member Paid:</strong> Expenses Due increases from ${formatRupeesFromPaise(bal.expensesDuePaise)} to <strong>${formatRupeesFromPaise(bal.expensesDuePaise + amountPaise)}</strong>.`;
        }
        if (kind === 'loan') {
            return `<strong>Member Loan:</strong> Loan Due increases from ${formatRupeesFromPaise(bal.loansDuePaise)} to <strong>${formatRupeesFromPaise(bal.loansDuePaise + amountPaise)}</strong>.`;
        }
        return '';
    }

    function updateInlineFormPreview() {
        const kind = document.getElementById('mpKindSelect')?.value || 'wagePayment';
        const expWrap = document.getElementById('mpInlineExpenseFields');
        const payer = document.getElementById('mpExpensePayerSelect')?.value || 'member';
        const bizWrap = document.getElementById('mpInlineBusinessAmountWrap');
        const previewBox = document.getElementById('mpInlinePreviewBox');
        if (expWrap) expWrap.style.display = kind === 'expense' ? 'grid' : 'none';
        if (bizWrap) bizWrap.style.display = (kind === 'expense' && payer === 'mixed') ? 'block' : 'none';
        if (previewBox) {
            const amtPaise = rupeesToPaise(document.getElementById('mpAmountInput')?.value);
            const bizPaise = rupeesToPaise(document.getElementById('mpExpenseBusinessAmountInput')?.value);
            if (amtPaise > 0 && selectedPaymentMemberId) {
                previewBox.style.display = 'block';
                previewBox.innerHTML = buildSettlementPreviewText({
                    memberId: selectedPaymentMemberId,
                    kind,
                    amountPaise: amtPaise,
                    payer,
                    businessPaidPaise: bizPaise
                });
            } else {
                previewBox.style.display = 'none';
                previewBox.innerHTML = '';
            }
        }
    }

    window.reverseReceiptAction = async (originalTxId) => {
        if (!window.isSuperAdmin) {
            showToast('Permission Denied', 'Only Super Admins can reverse receipts.', 'danger');
            return;
        }
        if (!selectedPaymentMemberId || !originalTxId) return;
        if (!confirm('Create a linked reversal entry for this receipt? The original receipt will stay in history.')) return;
        try {
            const res = await reverseMemberTransaction({
                memberId: selectedPaymentMemberId,
                originalTxId,
                reason: 'Operator correction reversal'
            });
            if (res.status === 'reversed') {
                showToast('Receipt Reversed', 'Linked reversal entry recorded.', 'success');
            }
        } catch (err) {
            console.error(err);
            showToast('Reversal Failed', err.message || 'Could not reverse receipt.', 'danger');
        }
    };

    function renderMemberPaymentsSection() {
        const selectEl = document.getElementById('memberPaymentMemberSelect');
        const wagesDueEl = document.getElementById('mpWagesDue');
        const wagesMetaEl = document.getElementById('mpWagesMeta');
        const loansDueEl = document.getElementById('mpLoansDue');
        const loansMetaEl = document.getElementById('mpLoansMeta');
        const expensesDueEl = document.getElementById('mpExpensesDue');
        const expensesMetaEl = document.getElementById('mpExpensesMeta');
        const totalOwedEl = document.getElementById('mpTotalOwed');
        const historyBody = document.getElementById('mpHistoryBody');
        const loadMoreBtn = document.getElementById('mpHistoryLoadMoreBtn');
        const ambiguousWrap = document.getElementById('mpAmbiguousWrap');
        const ambiguousList = document.getElementById('mpAmbiguousList');

        if (!selectEl) return;

        if (!selectedPaymentMemberId && selectEl.value) {
            selectedPaymentMemberId = selectEl.value;
        }
        if (selectedPaymentMemberId && selectEl.value !== selectedPaymentMemberId) {
            selectEl.value = selectedPaymentMemberId;
        }

        populateMemberTaskDropdown(document.getElementById('mpExpenseTaskSelect'), selectedPaymentMemberId);

        // Ambiguous legacy tasks panel (requires explicit per-record owner assignment)
        const ambiguousTasks = trackerTasks.filter(t => resolveTaskMemberId(t, trackerMembers).status === 'ambiguous');
        if (ambiguousWrap && ambiguousList) {
            if (ambiguousTasks.length > 0) {
                ambiguousWrap.style.display = 'block';
                ambiguousList.innerHTML = '';
                ambiguousTasks.forEach(task => {
                    const res = resolveTaskMemberId(task, trackerMembers);
                    const candidates = res.candidates || trackerMembers;
                    const row = document.createElement('div');
                    row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;padding:0.6rem 0.75rem;border-radius:6px;background:rgba(15,23,42,0.45);border:1px solid var(--border-color);';
                    const options = candidates.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(formatMemberOptionLabel(c, trackerMembers))}</option>`).join('');
                    row.innerHTML = `
                        <div style="font-size:0.82rem;">
                            <strong>${escapeHtml(task.dateStr)}</strong> — ${escapeHtml(task.name || task.wageCategory)}
                            <span style="color:var(--text-secondary);">(${escapeHtml(task.memberName)}, ${task.hours || 0}h, ₹${getTaskCalculatedCost(task).toFixed(2)})</span>
                        </div>
                        ${window.isSuperAdmin ? `
                            <div style="display:flex;gap:0.5rem;align-items:center;">
                                <select id="ambig_sel_${escapeHtml(task.id)}" class="select-filter" style="min-width:170px;">
                                    <option value="">Identify owner...</option>
                                    ${options}
                                </select>
                                <button type="button" class="btn-primary" style="padding:0.35rem 0.75rem;font-size:0.78rem;"
                                    onclick="assignAmbiguousTaskMember('${escapeHtml(task.id)}', document.getElementById('ambig_sel_${escapeHtml(task.id)}').value)">Assign</button>
                            </div>
                        ` : `<span style="font-size:0.78rem;color:var(--warn-color);">Needs Super Admin assignment</span>`}
                    `;
                    ambiguousList.appendChild(row);
                });
            } else {
                ambiguousWrap.style.display = 'none';
                ambiguousList.innerHTML = '';
            }
        }

        if (!selectedPaymentMemberId) {
            if (wagesDueEl) wagesDueEl.textContent = '₹0.00';
            if (loansDueEl) loansDueEl.textContent = '₹0.00';
            if (expensesDueEl) expensesDueEl.textContent = '₹0.00';
            if (totalOwedEl) totalOwedEl.textContent = '₹0.00';
            if (historyBody) historyBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:1rem;">Select a team member to view balances and payment history.</td></tr>';
            if (loadMoreBtn) loadMoreBtn.style.display = 'none';
            return;
        }

        const balances = computeMemberBalancesPaise(selectedPaymentMemberId, trackerTasks, trackerMembers, memberPaymentTotalsById);
        const memberTxs = memberTransactions.filter(tx => tx.memberId === selectedPaymentMemberId);

        // Compute active (non-reversed) category totals for card subtext
        let totalLentPaise = 0;
        let totalLoanRepaidPaise = 0;
        let totalExpenseSpentPaise = 0;
        let totalExpenseReimbursedPaise = 0;
        memberTxs.forEach(tx => {
            if (tx.reversedByEventId || tx.kind === 'reversal') return;
            const amt = Number(tx.amountPaise) || 0;
            if (tx.kind === 'loan') totalLentPaise += amt;
            else if (tx.kind === 'loanPayment') totalLoanRepaidPaise += amt;
            else if (tx.kind === 'expense') {
                const payable = tx.payablePaise !== undefined ? Number(tx.payablePaise) || 0 : (tx.payer === 'business_cash' || tx.payer === 'existing_loan' ? 0 : amt);
                totalExpenseSpentPaise += payable;
            }
            else if (tx.kind === 'expensePayment') totalExpenseReimbursedPaise += amt;
        });

        if (wagesDueEl) {
            wagesDueEl.innerHTML = balances.wagesDuePaise < 0
                ? `${escapeHtml(formatRupeesFromPaise(balances.wagesDuePaise))} <span style="font-size:0.72rem;padding:2px 6px;border-radius:10px;background:rgba(56,189,248,0.15);color:#38bdf8;">Credit</span>`
                : escapeHtml(formatRupeesFromPaise(balances.wagesDuePaise));
        }
        if (wagesMetaEl) {
            wagesMetaEl.textContent = `Earned ${formatRupeesFromPaise(balances.earnedPaise)} − Cleared ${formatRupeesFromPaise(balances.totalWagesPaidPaise)}`;
        }
        if (loansDueEl) loansDueEl.textContent = formatRupeesFromPaise(balances.loansDuePaise);
        if (loansMetaEl) loansMetaEl.textContent = `Lent ${formatRupeesFromPaise(totalLentPaise)} − Repaid ${formatRupeesFromPaise(totalLoanRepaidPaise)}`;
        if (expensesDueEl) expensesDueEl.textContent = formatRupeesFromPaise(balances.expensesDuePaise);
        if (expensesMetaEl) expensesMetaEl.textContent = `Spent ${formatRupeesFromPaise(totalExpenseSpentPaise)} − Reimbursed ${formatRupeesFromPaise(totalExpenseReimbursedPaise)}`;
        if (totalOwedEl) totalOwedEl.textContent = formatRupeesFromPaise(balances.totalOwedPaise);

        // Filter & paginate dated history independently
        const catFilter = document.getElementById('mpHistoryCategoryFilter')?.value || 'all';
        const methodFilter = document.getElementById('mpHistoryMethodFilter')?.value || 'all';

        let combinedHistory = [...memberTxs, ...balances.historicalPaidItems].sort((a, b) => {
            const dCmp = String(b.date || '').localeCompare(String(a.date || ''));
            if (dCmp !== 0) return dCmp;
            return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
        });

        if (catFilter !== 'all') {
            combinedHistory = combinedHistory.filter(item => {
                const grp = (mpKindMeta[item.kind] || {}).categoryGroup || '';
                return grp === catFilter;
            });
        }
        if (methodFilter !== 'all') {
            combinedHistory = combinedHistory.filter(item => (item.method || '') === methodFilter);
        }

        const visibleHistory = combinedHistory.slice(0, mpHistoryLimit);
        if (loadMoreBtn) {
            loadMoreBtn.style.display = combinedHistory.length > mpHistoryLimit ? 'inline-block' : 'none';
        }

        if (historyBody) {
            historyBody.innerHTML = '';
            if (visibleHistory.length === 0) {
                historyBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:1rem;">No payment or balance history matches the filter.</td></tr>';
            } else {
                const frag = document.createDocumentFragment();
                visibleHistory.forEach(item => {
                    const meta = mpKindMeta[item.kind] || { label: item.kind, effect: '' };
                    const isReversed = Boolean(item.reversedByEventId);
                    const tr = document.createElement('tr');
                    if (isReversed) tr.style.opacity = '0.62';

                    const detailParts = [];
                    if (item.kind === 'expense') {
                        const payerText = item.payer === 'business_cash' ? 'Business Cash (Cost Only)' : (item.payer === 'existing_loan' ? 'Existing Loan (Cost Only)' : (item.payer === 'mixed' ? `Mixed (Member ${formatRupeesFromPaise(item.memberPaidPaise)} + Business ${formatRupeesFromPaise(item.businessPaidPaise)})` : 'Member Paid'));
                        detailParts.push(`[${item.category || 'other'} · ${payerText}]`);
                    }
                    if (item.note) detailParts.push(item.note);
                    if (Array.isArray(item.allocations) && item.allocations.length > 0) {
                        const allocSummary = item.allocations.slice(0, 3).map(a => `${a.workDate || ''} ${a.description} (${formatRupeesFromPaise(a.amountPaise)})`).join(', ');
                        const extra = item.allocations.length > 3 ? ` +${item.allocations.length - 3} more` : '';
                        detailParts.push(`Cleared: ${allocSummary}${extra}`);
                    }
                    if (item.operatorUid) detailParts.push(`By: ${item.operatorUid}`);
                    if (isReversed) detailParts.push('(Reversed)');

                    const snapshotText = (item.beforePaise !== undefined && item.afterPaise !== undefined)
                        ? `${formatRupeesFromPaise(item.beforePaise)} &rarr; ${formatRupeesFromPaise(item.afterPaise)}`
                        : meta.effect;

                    const canReverse = window.isSuperAdmin && !item.isHistorical && item.kind !== 'reversal' && !isReversed;
                    const actionCell = canReverse
                        ? `<button type="button" class="btn-grid-action" style="padding:0.2rem 0.55rem;font-size:0.72rem;" onclick="reverseReceiptAction('${escapeHtml(item.id)}')">Reverse</button>`
                        : `<span style="font-size:0.75rem;color:var(--text-secondary);">${isReversed ? 'Reversed' : (item.isHistorical ? 'Historical' : '—')}</span>`;

                    tr.innerHTML = `
                        <td style="white-space:nowrap;color:var(--text-secondary);font-size:0.85rem;">${escapeHtml(item.date || '')}</td>
                        <td style="font-weight:600;">${escapeHtml(meta.label)}</td>
                        <td>${escapeHtml(item.method || '')}</td>
                        <td style="color:var(--text-secondary);font-size:0.8rem;">${escapeHtml(detailParts.join(' · ') || '—')}</td>
                        <td style="white-space:nowrap;color:var(--text-secondary);font-size:0.8rem;">${snapshotText}</td>
                        <td style="font-weight:700;color:var(--accent-color);">${escapeHtml(formatRupeesFromPaise(item.amountPaise))}</td>
                        <td>${actionCell}</td>
                    `;
                    frag.appendChild(tr);
                });
                historyBody.appendChild(frag);
            }
        }
        updateInlineFormPreview();
    }

    // Settlement Action Modal (Opaque Light Dialog with Auto-Focus, Prefill & Live Preview)
    const settlementModal = document.getElementById('settlementActionModal');
    const settlementModalForm = document.getElementById('settlementModalForm');
    const smKindSelect = document.getElementById('smKindSelect');
    const smAmountInput = document.getElementById('smAmountInput');
    const smTargetItemGroup = document.getElementById('smTargetItemGroup');
    const smTargetItemSelect = document.getElementById('smTargetItemSelect');
    const smExpenseFields = document.getElementById('smExpenseFields');
    const smExpensePayerSelect = document.getElementById('smExpensePayerSelect');
    const smBusinessAmountGroup = document.getElementById('smBusinessAmountGroup');
    const smExpenseBusinessAmountInput = document.getElementById('smExpenseBusinessAmountInput');
    const smPreviewBox = document.getElementById('smPreviewBox');

    function refreshSettlementModalState(prefillAmount = false) {
        if (!smKindSelect) return;
        const kind = smKindSelect.value;
        const isPayment = kind === 'wagePayment' || kind === 'expensePayment' || kind === 'loanPayment';
        const isExpense = kind === 'expense';
        if (smTargetItemGroup) smTargetItemGroup.style.display = isPayment ? 'block' : 'none';
        if (smExpenseFields) smExpenseFields.style.display = isExpense ? 'block' : 'none';
        const payer = smExpensePayerSelect ? smExpensePayerSelect.value : 'member';
        if (smBusinessAmountGroup) smBusinessAmountGroup.style.display = (isExpense && payer === 'mixed') ? 'block' : 'none';

        if (isPayment && smTargetItemSelect) {
            const cat = kind === 'wagePayment' ? 'wage' : (kind === 'expensePayment' ? 'expense' : 'loan');
            const openItems = computeOpenSettlementItems(selectedPaymentMemberId, cat, trackerTasks, trackerMembers, memberTransactions);
            smTargetItemSelect.innerHTML = '<option value="">Oldest open items first (Auto)</option>';
            openItems.forEach(it => {
                smTargetItemSelect.innerHTML += `<option value="${escapeHtml(it.itemId)}">${escapeHtml(it.dateLabel || it.workDate)} — ${escapeHtml(it.description)} (${formatRupeesFromPaise(it.remainingPaise)} due)</option>`;
            });
        }
        if (isExpense) {
            populateMemberTaskDropdown(document.getElementById('smExpenseTaskSelect'), selectedPaymentMemberId);
        }
        if (prefillAmount && smAmountInput) {
            if (isPayment) {
                const availPaise = getMemberAvailableDuePaise(selectedPaymentMemberId, kind);
                smAmountInput.value = availPaise > 0 ? (availPaise / 100).toFixed(2) : '';
            } else {
                smAmountInput.value = '';
            }
        }
        if (smPreviewBox && smAmountInput) {
            const amtPaise = rupeesToPaise(smAmountInput.value);
            const bizPaise = rupeesToPaise(smExpenseBusinessAmountInput ? smExpenseBusinessAmountInput.value : 0);
            smPreviewBox.innerHTML = buildSettlementPreviewText({
                memberId: selectedPaymentMemberId,
                kind,
                amountPaise: amtPaise,
                payer,
                businessPaidPaise: bizPaise,
                targetItemId: smTargetItemSelect ? smTargetItemSelect.value : ''
            });
        }
    }

    function openSettlementModal(defaultKind = 'wagePayment') {
        if (!window.isSuperAdmin) {
            showToast('Permission Denied', 'Only Super Admins can record transactions.', 'danger');
            return;
        }
        if (!selectedPaymentMemberId) {
            showToast('Select Member', 'Please select a team member first.', 'danger');
            return;
        }
        if (!settlementModal) return;
        draftSettlementModalTxId = generateDraftTransactionId();
        const titleMap = {
            wagePayment: 'Record Payment',
            expensePayment: 'Record Payment',
            loanPayment: 'Record Payment',
            expense: 'Log Expense',
            loan: 'Record Member Loan'
        };
        const titleEl = document.getElementById('settlementModalTitle');
        if (titleEl) titleEl.textContent = titleMap[defaultKind] || 'Record Transaction';
        if (smKindSelect) smKindSelect.value = defaultKind;
        const smDate = document.getElementById('smDateInput');
        if (smDate) {
            const t = new Date();
            smDate.value = formatLocalIsoDate(t.getFullYear(), t.getMonth(), t.getDate());
        }
        const smNote = document.getElementById('smNoteInput');
        if (smNote) smNote.value = '';
        if (smExpenseBusinessAmountInput) smExpenseBusinessAmountInput.value = '';
        refreshSettlementModalState(true);
        settlementModal.style.display = 'flex';
        setTimeout(() => {
            if (smAmountInput) {
                smAmountInput.focus();
                smAmountInput.select();
            }
        }, 30);
    }

    document.getElementById('mpOpenPayModalBtn')?.addEventListener('click', () => openSettlementModal('wagePayment'));
    document.getElementById('mpOpenExpenseModalBtn')?.addEventListener('click', () => openSettlementModal('expense'));
    document.getElementById('mpOpenLoanModalBtn')?.addEventListener('click', () => openSettlementModal('loan'));
    document.getElementById('closeSettlementModalBtn')?.addEventListener('click', () => { if (settlementModal) settlementModal.style.display = 'none'; });
    document.getElementById('smCancelBtn')?.addEventListener('click', () => { if (settlementModal) settlementModal.style.display = 'none'; });

    smKindSelect?.addEventListener('change', () => refreshSettlementModalState(true));
    smExpensePayerSelect?.addEventListener('change', () => refreshSettlementModalState(false));
    smTargetItemSelect?.addEventListener('change', () => {
        if (smTargetItemSelect.value && smAmountInput && smKindSelect) {
            const cat = smKindSelect.value === 'wagePayment' ? 'wage' : (smKindSelect.value === 'expensePayment' ? 'expense' : 'loan');
            const items = computeOpenSettlementItems(selectedPaymentMemberId, cat, trackerTasks, trackerMembers, memberTransactions);
            const chosen = items.find(i => i.itemId === smTargetItemSelect.value);
            if (chosen) smAmountInput.value = (chosen.remainingPaise / 100).toFixed(2);
        }
        refreshSettlementModalState(false);
    });
    smAmountInput?.addEventListener('input', () => refreshSettlementModalState(false));
    smExpenseBusinessAmountInput?.addEventListener('input', () => refreshSettlementModalState(false));

    let isSavingSettlementModal = false;
    settlementModalForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!window.isSuperAdmin || isSavingSettlementModal) return;
        const submitBtn = document.getElementById('smSubmitBtn');
        const origText = submitBtn ? submitBtn.textContent : 'Save';
        isSavingSettlementModal = true;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';
        }
        try {
            const kind = smKindSelect.value;
            const amountPaise = rupeesToPaise(smAmountInput.value);
            const date = document.getElementById('smDateInput').value;
            const method = document.getElementById('smMethodSelect').value;
            const note = document.getElementById('smNoteInput').value.trim();
            const category = document.getElementById('smExpenseCategorySelect')?.value || 'other';
            const payer = smExpensePayerSelect ? smExpensePayerSelect.value : 'member';
            const businessPaidPaise = rupeesToPaise(smExpenseBusinessAmountInput?.value);
            const taskId = document.getElementById('smExpenseTaskSelect')?.value || '';
            const targetItemId = smTargetItemSelect ? smTargetItemSelect.value : '';

            if (!draftSettlementModalTxId) draftSettlementModalTxId = generateDraftTransactionId();
            const result = await recordMemberTransaction({
                memberId: selectedPaymentMemberId,
                kind,
                amountPaise,
                date,
                method,
                note,
                draftId: draftSettlementModalTxId,
                category,
                payer,
                businessPaidPaise,
                taskId,
                targetItemId
            });
            if (result.status === 'created') {
                draftSettlementModalTxId = generateDraftTransactionId();
                if (settlementModal) settlementModal.style.display = 'none';
                showToast('Saved', `${(mpKindMeta[kind] || {}).label || kind} recorded (${formatRupeesFromPaise(amountPaise)}).`, 'success');
            }
        } catch (err) {
            console.error('Settlement modal error:', err);
            showToast('Rejected', err.message || 'Could not save transaction.', 'danger');
        } finally {
            isSavingSettlementModal = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = origText;
            }
        }
    });

    // Member Payments event listeners
    const memberPaymentMemberSelect = document.getElementById('memberPaymentMemberSelect');
    if (memberPaymentMemberSelect) {
        memberPaymentMemberSelect.addEventListener('change', (e) => {
            selectedPaymentMemberId = e.target.value;
            mpHistoryLimit = 15;
            draftMemberTransactionId = generateDraftTransactionId();
            renderMemberPaymentsSection();
        });
    }

    document.getElementById('mpHistoryCategoryFilter')?.addEventListener('change', () => {
        mpHistoryLimit = 15;
        renderMemberPaymentsSection();
    });
    document.getElementById('mpHistoryMethodFilter')?.addEventListener('change', () => {
        mpHistoryLimit = 15;
        renderMemberPaymentsSection();
    });
    document.getElementById('mpHistoryLoadMoreBtn')?.addEventListener('click', () => {
        mpHistoryLimit += 15;
        renderMemberPaymentsSection();
    });

    document.getElementById('mpKindSelect')?.addEventListener('change', updateInlineFormPreview);
    document.getElementById('mpExpensePayerSelect')?.addEventListener('change', updateInlineFormPreview);
    document.getElementById('mpAmountInput')?.addEventListener('input', updateInlineFormPreview);
    document.getElementById('mpExpenseBusinessAmountInput')?.addEventListener('input', updateInlineFormPreview);

    const mpDateInput = document.getElementById('mpDateInput');
    if (mpDateInput && !mpDateInput.value) {
        const today = new Date();
        mpDateInput.value = formatLocalIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
    }
    draftMemberTransactionId = generateDraftTransactionId();

    const memberPaymentForm = document.getElementById('memberPaymentForm');
    let isSavingMemberPayment = false;
    if (memberPaymentForm) {
        memberPaymentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!window.isSuperAdmin) {
                showToast('Permission Denied', 'Only Super Admins can record member transactions.', 'danger');
                return;
            }
            if (isSavingMemberPayment) return;

            const submitBtn = document.getElementById('mpSubmitBtn');
            const origText = submitBtn ? submitBtn.textContent : 'Save Transaction';
            isSavingMemberPayment = true;
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Saving...';
            }

            try {
                const memberId = selectedPaymentMemberId || (memberPaymentMemberSelect ? memberPaymentMemberSelect.value : '');
                const kind = document.getElementById('mpKindSelect').value;
                const amountPaise = rupeesToPaise(document.getElementById('mpAmountInput').value);
                const date = document.getElementById('mpDateInput').value;
                const method = document.getElementById('mpMethodSelect').value;
                const note = document.getElementById('mpNoteInput').value.trim();
                const category = document.getElementById('mpExpenseCategorySelect')?.value || 'other';
                const payer = document.getElementById('mpExpensePayerSelect')?.value || 'member';
                const businessPaidPaise = rupeesToPaise(document.getElementById('mpExpenseBusinessAmountInput')?.value);
                const taskId = document.getElementById('mpExpenseTaskSelect')?.value || '';

                if (!draftMemberTransactionId) {
                    draftMemberTransactionId = generateDraftTransactionId();
                }

                const result = await recordMemberTransaction({
                    memberId,
                    kind,
                    amountPaise,
                    date,
                    method,
                    note,
                    draftId: draftMemberTransactionId,
                    category,
                    payer,
                    businessPaidPaise,
                    taskId
                });

                if (result.status === 'created') {
                    // Generate a fresh draft ID only after a successful commit
                    draftMemberTransactionId = generateDraftTransactionId();
                    document.getElementById('mpAmountInput').value = '';
                    document.getElementById('mpNoteInput').value = '';
                    if (document.getElementById('mpExpenseBusinessAmountInput')) document.getElementById('mpExpenseBusinessAmountInput').value = '';
                    updateInlineFormPreview();
                    showToast('Transaction Recorded', `${(mpKindMeta[kind] || {}).label || kind} saved (${formatRupeesFromPaise(amountPaise)}).`, 'success');
                }
            } catch (err) {
                console.error('Member transaction error:', err);
                showToast('Transaction Rejected', err.message || 'Failed to save transaction.', 'danger');
            } finally {
                isSavingMemberPayment = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = origText;
                }
            }
        });
    }

    // Expose pure helpers for verification/testing
    window.MemberPaymentsHelpers = {
        rupeesToPaise,
        formatRupeesFromPaise,
        resolveTaskMemberId,
        buildWageEntries,
        computeOpenSettlementItems,
        allocatePaymentOldestFirst,
        computeMemberAllTimeWageStats,
        computeMemberBalancesPaise,
        recordMemberTransaction,
        reverseMemberTransaction
    };

    // Modal Operations// Modals controllers
    const trackerAddModal = document.getElementById('trackerAddModal');
    const trackerMemberModal = document.getElementById('trackerMemberModal');
    
    const sidebarCreateTaskBtn = document.getElementById('sidebarCreateTaskBtn');
    const trackerLogHoursBtn = document.getElementById('trackerLogHoursBtn');
    const headerLogHoursBtn = document.getElementById('headerLogHoursBtn');
    
    const closeTrackerAddModalBtn = document.getElementById('closeTrackerAddModalBtn');
    const closeTrackerMemberModalBtn = document.getElementById('closeTrackerMemberModalBtn');

    let currentEditingTaskId = null;

    // Open log hours modal
    function openLogHoursModal() {
        currentEditingTaskId = null;
        document.getElementById('trackerAddForm').reset();
        trackerAddModal.querySelector('h2').textContent = 'Log Work Details';
        const delBtn = document.getElementById('deleteTaskBtn');
        if (delBtn) delBtn.style.display = 'none';
        trackerAddModal.style.display = 'flex';
    }

    if (sidebarCreateTaskBtn) sidebarCreateTaskBtn.addEventListener('click', openLogHoursModal);
    if (trackerLogHoursBtn) trackerLogHoursBtn.addEventListener('click', openLogHoursModal);
    if (headerLogHoursBtn) headerLogHoursBtn.addEventListener('click', openLogHoursModal);

    window.openAddTaskPopup = (memberName, dateStr, memberId = '') => {
        currentEditingTaskId = null;
        document.getElementById('trackerAddForm').reset();
        trackerAddModal.querySelector('h2').textContent = 'Log Work Details';
        
        const memberSelect = document.getElementById('taskMemberSelect');
        const dateSelect = document.getElementById('taskDateSelect');
        
        if (memberSelect) {
            let targetId = memberId;
            if (!targetId && memberName) {
                const matches = trackerMembers.filter(m => (m.name || '').trim().toLowerCase() === memberName.trim().toLowerCase());
                if (matches.length === 1) targetId = matches[0].id;
            }
            memberSelect.value = targetId || '';
        }
        if (dateSelect) dateSelect.value = dateStr;
        
        const delBtn = document.getElementById('deleteTaskBtn');
        if (delBtn) delBtn.style.display = 'none';
        
        trackerAddModal.style.display = 'flex';
    };

    window.toggleWageFields = function() {
        const cat = document.getElementById('wageCategory').value;
        const dFields = document.getElementById('deliveryFields');
        const mFields = document.getElementById('meetingFields');
        if (dFields) dFields.style.display = (cat === 'delivery') ? 'block' : 'none';
        if (mFields) mFields.style.display = (cat === 'meeting') ? 'block' : 'none';
    };

    window.startEditTask = (taskId) => {
        const task = trackerTasks.find(t => t.id === taskId);
        if (!task) return;
        currentEditingTaskId = taskId;
        
        trackerAddModal.querySelector('h2').textContent = 'Edit Work Details';
        const resolved = resolveTaskMemberId(task, trackerMembers);
        document.getElementById('taskMemberSelect').value = resolved.status === 'matched' ? resolved.memberId : '';
        const dateSelectEl = document.getElementById('taskDateSelect');
        if (dateSelectEl) {
            if (task.dateStr && !Array.from(dateSelectEl.options).some(o => o.value === task.dateStr)) {
                const opt = document.createElement('option');
                opt.value = task.dateStr;
                opt.textContent = task.dateStr;
                dateSelectEl.appendChild(opt);
            }
            dateSelectEl.value = task.dateStr || '';
        }
        document.getElementById('taskName').value = task.name;
        
        document.getElementById('wageCategory').value = (task.wageCategory || 'production').toLowerCase();
        if (typeof toggleWageFields === 'function') toggleWageFields();
        
        document.getElementById('taskHours').value = task.hours;
        document.getElementById('hasVehicle').checked = task.hasVehicle || false;
        document.getElementById('commissionAmount').value = task.commissionAmount || '';
        document.getElementById('taskStatus').value = (task.status || 'completed').toLowerCase();
        
        const delBtn = document.getElementById('deleteTaskBtn');
        if (delBtn) delBtn.style.display = 'block';
        
        trackerAddModal.style.display = 'flex';
    };

    if (closeTrackerAddModalBtn) {
        closeTrackerAddModalBtn.addEventListener('click', () => { trackerAddModal.style.display = 'none'; });
    }
    if (closeTrackerMemberModalBtn) {
        closeTrackerMemberModalBtn.addEventListener('click', () => { trackerMemberModal.style.display = 'none'; });
    }
    
    // Add Member column trigger
    const addMemberBtn = document.getElementById('addMemberBtn');
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', () => {
            document.getElementById('trackerMemberForm').reset();
            trackerMemberModal.style.display = 'flex';
        });
    }

    // Save/Edit task form submit (with double-submit lock + memberId + explicit year/month/isoDate)
    const trackerAddForm = document.getElementById('trackerAddForm');
    let isSavingTrackerTask = false;
    if (trackerAddForm) {
        trackerAddForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (isSavingTrackerTask) return;

            const submitBtn = trackerAddForm.querySelector('button[type="submit"]');
            const origBtnText = submitBtn ? submitBtn.textContent : 'Save Log Entry';
            isSavingTrackerTask = true;
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Saving...';
            }

            const selectedMemberId = document.getElementById('taskMemberSelect').value;
            const selectedMemberObj = trackerMembers.find(m => m.id === selectedMemberId);
            const memberId = selectedMemberObj ? selectedMemberObj.id : selectedMemberId;
            const memberName = selectedMemberObj ? selectedMemberObj.name : '';
            const dateStr = document.getElementById('taskDateSelect').value;
            const name = document.getElementById('taskName').value.trim();
            const wageCategory = document.getElementById('wageCategory').value;
            const hours = parseFloat(document.getElementById('taskHours').value) || 0;
            const hasVehicle = document.getElementById('hasVehicle').checked;
            const commissionAmount = parseFloat(document.getElementById('commissionAmount').value) || 0;
            const status = document.getElementById('taskStatus').value;
            
            let calculatedCost = 0;
            if (wageCategory === 'production') {
                calculatedCost = hours > 0 ? (hours <= 4 ? 100 : 200) : 0;
            } else if (wageCategory === 'delivery') {
                calculatedCost = hasVehicle ? 150 : 50;
            } else if (wageCategory === 'meeting') {
                calculatedCost = commissionAmount;
            }

            const dayMatch = (dateStr || '').match(/\d+/);
            const selectedDay = dayMatch ? parseInt(dayMatch[0], 10) : new Date().getDate();
            let taskYear = viewYear;
            let taskMonth = viewMonth;
            if (currentEditingTaskId) {
                const existingTask = trackerTasks.find(t => t.id === currentEditingTaskId);
                if (existingTask && existingTask.dateStr === dateStr && typeof existingTask.year === 'number' && typeof existingTask.month === 'number') {
                    taskYear = existingTask.year;
                    taskMonth = existingTask.month;
                }
            }

            const submitData = {
                memberId,
                memberName,
                dateStr,
                year: taskYear,
                month: taskMonth,
                isoDate: formatLocalIsoDate(taskYear, taskMonth, selectedDay),
                name,
                status,
                wageCategory,
                hours,
                hasVehicle,
                commissionAmount,
                calculatedCost,
                updatedAt: Date.now()
            };

            try {
                if (currentEditingTaskId) {
                    await db.collection('tracker_tasks').doc(currentEditingTaskId).update(submitData);
                    showToast('Log Entry Saved', 'Task updated successfully.', 'success');
                } else {
                    submitData.createdAt = Date.now();
                    submitData.paymentStatus = 'pending'; // New tasks start as Pending
                    await db.collection('tracker_tasks').add(submitData);
                    showToast('Work Hours Logged', 'Logged new hours successfully.', 'success');
                }
                trackerAddModal.style.display = 'none';
            } catch (err) {
                console.error(err);
                showToast('Error', 'Failed to log hours.', 'danger');
            } finally {
                isSavingTrackerTask = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = origBtnText;
                }
            }
        });
    }

    // Add Member form submit (with double-submit lock)
    const trackerMemberForm = document.getElementById('trackerMemberForm');
    let isSavingTrackerMember = false;
    if (trackerMemberForm) {
        trackerMemberForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (isSavingTrackerMember) return;

            const submitBtn = trackerMemberForm.querySelector('button[type="submit"]');
            const origBtnText = submitBtn ? submitBtn.textContent : 'Add to Team';
            isSavingTrackerMember = true;
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Adding...';
            }

            const name = document.getElementById('memberName').value.trim();
            const role = document.getElementById('memberRole').value.trim();

            try {
                await db.collection('tracker_members').add({
                    name, role, createdAt: Date.now()
                });
                trackerMemberModal.style.display = 'none';
                showToast('Member Added', `${name} added to the team columns.`, 'success');
            } catch (err) {
                console.error(err);
                showToast('Error', 'Failed to add member.', 'danger');
            } finally {
                isSavingTrackerMember = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = origBtnText;
                }
            }
        });
    }

    // (Month Navigation Listeners are set up above near other filter listeners)

    // Delete team member & clean tasks (safe for duplicate names)
    window.deleteMember = async (memberId, memberName) => {
        if (confirm(`Are you sure you want to delete team member ${memberName}? All their logged tasks will also be deleted.`)) {
            try {
                const sameNameCount = trackerMembers.filter(m => (m.name || '').trim().toLowerCase() === (memberName || '').trim().toLowerCase()).length;
                await db.collection('tracker_members').doc(memberId).delete();
                
                const batch = db.batch();
                const idSnap = await db.collection('tracker_tasks').where('memberId', '==', memberId).get();
                idSnap.forEach(doc => batch.delete(doc.ref));

                if (sameNameCount <= 1) {
                    const nameSnap = await db.collection('tracker_tasks').where('memberName', '==', memberName).get();
                    nameSnap.forEach(doc => {
                        if (!doc.data().memberId) batch.delete(doc.ref);
                    });
                }
                await batch.commit();
                
                showToast('Member Deleted', `${memberName} and their tasks have been removed.`, 'success');
            } catch (e) {
                console.error("Error deleting member", e);
                showToast('Error', 'Failed to delete member.', 'danger');
            }
        }
    };

    // Delete task log listener
    const deleteTaskBtn = document.getElementById('deleteTaskBtn');
    if (deleteTaskBtn) {
        deleteTaskBtn.addEventListener('click', async () => {
            if (currentEditingTaskId && confirm('Are you sure you want to delete this log entry?')) {
                try {
                    await db.collection('tracker_tasks').doc(currentEditingTaskId).delete();
                    trackerAddModal.style.display = 'none';
                    showToast('Log Entry Deleted', 'Task log removed.', 'success');
                } catch (err) {
                    console.error(err);
                    showToast('Error', 'Failed to delete log entry.', 'danger');
                }
            }
        });
    }

    // Window clicks to close modals
    window.addEventListener('click', (e) => {
        if (e.target === trackerAddModal) trackerAddModal.style.display = 'none';
        if (e.target === trackerMemberModal) trackerMemberModal.style.display = 'none';
    });

    // =========================================================================
    // NEATCREW TOOLBAR & TWO-AXIS SCROLL INTERACTIONS
    // =========================================================================

    // 1. Search Filtering
    const trackerSearchInput = document.getElementById('trackerSearchInput');
    if (trackerSearchInput) {
        trackerSearchInput.addEventListener('input', (e) => {
            window.trackerSearchQuery = (e.target.value || '').trim();
            renderCalendarGrid();
        });
    }

    // 2. Profile Dropdown Toggle
    const profileWidget = document.getElementById('neatcrewProfileWidget');
    const profileMenu = document.getElementById('profileMenu');
    if (profileWidget && profileMenu) {
        profileWidget.addEventListener('click', (e) => {
            e.stopPropagation();
            profileMenu.classList.toggle('show');
            profileWidget.classList.toggle('active');
        });
        document.addEventListener('click', (e) => {
            if (!profileWidget.contains(e.target)) {
                profileMenu.classList.remove('show');
                profileWidget.classList.remove('active');
            }
        });
    }

    // 3. Two-Axis Scroll Affordance Controls & Synchronization
    const gridViewport = document.getElementById('neatcrewGridViewport');
    const thumbH = document.getElementById('neatcrewThumbH');
    const trackH = document.getElementById('neatcrewTrackH');

    window.updateHorizontalScrollIndicator = function() {
        if (!gridViewport || !trackH || !thumbH) return;
        const maxScrollLeft = gridViewport.scrollWidth - gridViewport.clientWidth;
        if (maxScrollLeft > 0) {
            const ratio = gridViewport.scrollLeft / maxScrollLeft;
            const availableWidth = trackH.clientWidth - thumbH.clientWidth;
            thumbH.style.transform = `translateX(${ratio * availableWidth}px)`;
            thumbH.style.display = 'block';
        } else {
            thumbH.style.display = 'none';
        }
    };

    if (gridViewport) {
        gridViewport.addEventListener('scroll', window.updateHorizontalScrollIndicator, { passive: true });
        window.addEventListener('resize', window.updateHorizontalScrollIndicator);
    }

    document.getElementById('scrollMembersLeftBtn')?.addEventListener('click', () => {
        gridViewport?.scrollBy({ left: -220, behavior: 'smooth' });
    });

    document.getElementById('scrollMembersRightBtn')?.addEventListener('click', () => {
        gridViewport?.scrollBy({ left: 220, behavior: 'smooth' });
    });

    window.scrollGridRight = () => {
        gridViewport?.scrollBy({ left: 220, behavior: 'smooth' });
    };

    // 4. Header Logout Button fallback
    document.getElementById('headerLogoutBtn')?.addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        checkAuth();
    });

    // 5. Month Display click jumps to current month
    document.getElementById('monthPickerTrigger')?.addEventListener('click', () => {
        const currentMonthBtn = document.getElementById('currentMonthBtn');
        if (currentMonthBtn) currentMonthBtn.click();
    });

    // 6. Settings Link in Sidebar opens Alert Settings modal
    document.getElementById('sidebarSettingsBtn')?.addEventListener('click', () => {
        const notifModal = document.getElementById('notifModal');
        if (notifModal) notifModal.style.display = 'flex';
    });

});
