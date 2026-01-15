// Authentication Functions

function checkAuth() {
    const token = localStorage.getItem('accessToken');
    const refresh = localStorage.getItem('refreshToken');
    const user = localStorage.getItem('user');

    if (token && user) {
        accessToken = token;
        refreshToken = refresh;
        currentUser = JSON.parse(user);
        showMainContent();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        accessToken = data.data.accessToken;
        refreshToken = data.data.refreshToken;
        currentUser = data.data.user;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(currentUser));

        showAlert('Login successful!', 'success');
        showMainContent();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    try {
        const data = await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, role })
        });

        accessToken = data.data.accessToken;
        refreshToken = data.data.refreshToken;
        currentUser = data.data.user;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(currentUser));

        showAlert('Registration successful!', 'success');
        showMainContent();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function handleLogout() {
    try {
        await apiRequest('/auth/logout', {
            method: 'POST',
            body: JSON.stringify({ refreshToken })
        });
    } catch (error) {
        console.error('Logout error:', error);
    }

    localStorage.clear();
    accessToken = null;
    refreshToken = null;
    currentUser = null;
    
    document.getElementById('authSection').classList.add('active');
    document.getElementById('mainContent').classList.remove('active');
    document.getElementById('logoutBtn').style.display = 'none';
    
    showAlert('Logged out successfully', 'info');
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    if (isLoginMode) {
        document.getElementById('authTitle').textContent = 'Login';
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('authToggle').textContent = "Don't have an account? Register";
    } else {
        document.getElementById('authTitle').textContent = 'Register';
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('registerForm').style.display = 'block';
        document.getElementById('authToggle').textContent = "Already have an account? Login";
    }
}

function showMainContent() {
    document.getElementById('authSection').classList.remove('active');
    document.getElementById('mainContent').classList.add('active');
    document.getElementById('logoutBtn').style.display = 'block';
    
    const roleClass = currentUser.role.toLowerCase();
    document.getElementById('userDisplay').innerHTML = 
        `<span class="badge badge-${roleClass}">${currentUser.role}</span> ${currentUser.name}`;

    // Hide/show buttons based on role
    const canEdit = currentUser.role === 'ADMIN' || currentUser.role === 'DEALER';
    document.getElementById('addBrandBtn').style.display = canEdit ? 'block' : 'none';
    document.getElementById('addVehicleBtn').style.display = canEdit ? 'block' : 'none';

    loadBrands();
    loadVehicles();
    loadBrandsForDropdown();
    loadBrandsForFilter();
}