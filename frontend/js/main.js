// Main Application Initialization

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
});

function setupEventListeners() {
    // Auth forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('authToggle').addEventListener('click', toggleAuthMode);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => switchTab(e.target.dataset.tab));
    });

    // Brand buttons
    document.getElementById('addBrandBtn').addEventListener('click', () => openBrandModal());
    document.getElementById('brandForm').addEventListener('submit', handleBrandSubmit);

    // Vehicle buttons
    document.getElementById('addVehicleBtn').addEventListener('click', () => openVehicleModal());
    document.getElementById('vehicleForm').addEventListener('submit', handleVehicleSubmit);

    // File inputs
    document.getElementById('brandLogo').addEventListener('change', (e) => previewImage(e, 'brandLogoPreview', true));
    document.getElementById('vehicleImages').addEventListener('change', (e) => previewImage(e, 'vehicleImagesPreview', false));

    // Filters
    document.getElementById('brandSearch').addEventListener('input', debounce(() => loadBrands(), 500));
    document.getElementById('brandActiveFilter').addEventListener('change', () => loadBrands());
    
    document.getElementById('vehicleSearch').addEventListener('input', debounce(() => loadVehicles(), 500));
    document.getElementById('vehicleBrandFilter').addEventListener('change', () => loadVehicles());
    document.getElementById('vehicleTypeFilter').addEventListener('change', () => loadVehicles());
    document.getElementById('vehicleFuelFilter').addEventListener('change', () => loadVehicles());

    // Close modals on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    
    const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
        document.getElementById(tabName + 'Section').classList.add('active');
    }
}