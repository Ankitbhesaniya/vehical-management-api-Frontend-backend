// Brand Management Functions

async function loadBrands(page = 1) {
    const search = document.getElementById('brandSearch').value;
    const isActive = document.getElementById('brandActiveFilter').value;
    
    let url = `/brands?page=${page}&limit=9`;
    if (search) url += `&search=${search}`;
    if (isActive) url += `&isActive=${isActive}`;

    document.getElementById('brandsLoading').style.display = 'block';

    try {
        const data = await apiRequest(url);
        displayBrands(data.data.brands);
        displayPagination('brands', data.data.pagination, loadBrands);
    } catch (error) {
        showAlert(error.message, 'error');
    } finally {
        document.getElementById('brandsLoading').style.display = 'none';
    }
}

function displayBrands(brands) {
    const grid = document.getElementById('brandsGrid');
    grid.innerHTML = '';

    if (brands.length === 0) {
        grid.innerHTML = '<div class="empty-state"><h3>No brands found</h3><p>Try adjusting your filters</p></div>';
        return;
    }

    brands.forEach(brand => {
        const canEdit = currentUser.role === 'ADMIN' || currentUser.role === 'DEALER';
        const canDelete = currentUser.role === 'ADMIN';

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            ${brand.logo ? `<img src="${brand.logo}" alt="${brand.name}">` : '<div style="background:#edf2f7;height:200px;border-radius:5px;display:flex;align-items:center;justify-content:center;margin-bottom:15px;color:#718096;">No Logo</div>'}
            <h3>${brand.name}</h3>
            ${brand.country ? `<p>🌍 ${brand.country}</p>` : ''}
            ${brand.description ? `<p>${brand.description.substring(0, 100)}${brand.description.length > 100 ? '...' : ''}</p>` : ''}
            ${brand.website ? `<p>🔗 <a href="${brand.website}" target="_blank" style="color:#667eea;">Website</a></p>` : ''}
            <p><span class="badge ${brand.isActive ? 'badge-customer' : 'badge-admin'}">${brand.isActive ? 'Active' : 'Inactive'}</span></p>
            <div class="card-actions">
                <button class="btn btn-primary" onclick="viewBrand('${brand._id}')">View</button>
                ${canEdit ? `<button class="btn btn-secondary" onclick="editBrand('${brand._id}')">Edit</button>` : ''}
                ${canDelete ? `<button class="btn btn-danger" onclick="deleteBrand('${brand._id}', '${brand.name.replace(/'/g, "\\'")}')">Delete</button>` : ''}
            </div>
        `;
        grid.appendChild(card);
    });
}

async function viewBrand(id) {
    try {
        const data = await apiRequest(`/brands/${id}`);
        const brand = data.data.brand;
        
        const modal = document.getElementById('viewBrandModal');
        const detailsDiv = document.getElementById('brandDetails');
        
        detailsDiv.innerHTML = `
            ${brand.logo ? `<img src="${brand.logo}" alt="${brand.name}" style="width:100%;max-height:300px;object-fit:contain;border-radius:5px;margin-bottom:20px;">` : ''}
            <h3 style="margin-bottom:15px;">${brand.name}</h3>
            ${brand.description ? `<p style="margin-bottom:10px;"><strong>Description:</strong> ${brand.description}</p>` : ''}
            ${brand.country ? `<p style="margin-bottom:10px;"><strong>Country:</strong> ${brand.country}</p>` : ''}
            ${brand.website ? `<p style="margin-bottom:10px;"><strong>Website:</strong> <a href="${brand.website}" target="_blank" style="color:#667eea;">${brand.website}</a></p>` : ''}
            <p style="margin-bottom:10px;"><strong>Status:</strong> <span class="badge ${brand.isActive ? 'badge-customer' : 'badge-admin'}">${brand.isActive ? 'Active' : 'Inactive'}</span></p>
            <p style="margin-bottom:10px;"><strong>Created:</strong> ${formatDate(brand.createdAt)}</p>
            ${brand.vehicles && brand.vehicles.length > 0 ? `
                <h4 style="margin-top:20px;margin-bottom:10px;">Vehicles (${brand.vehicles.length})</h4>
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;">
                    ${brand.vehicles.map(v => `
                        <div style="background:#f7fafc;padding:10px;border-radius:5px;">
                            ${v.images && v.images.length > 0 ? `<img src="${v.images[0]}" style="width:100%;height:100px;object-fit:cover;border-radius:3px;margin-bottom:5px;">` : ''}
                            <strong>${v.model}</strong><br>
                            <small>${v.year} • ${v.type}</small><br>
                            <small>${formatCurrency(v.price)}</small>
                        </div>
                    `).join('')}
                </div>
            ` : '<p style="margin-top:20px;color:#718096;">No vehicles yet</p>'}
        `;
        
        modal.classList.add('active');
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function closeViewBrandModal() {
    document.getElementById('viewBrandModal').classList.remove('active');
}

function openBrandModal(brand = null) {
    currentBrandId = brand ? brand._id : null;
    const modal = document.getElementById('brandModal');
    const title = document.getElementById('brandModalTitle');
    const form = document.getElementById('brandForm');
    
    if (brand) {
        title.textContent = 'Edit Brand';
        document.getElementById('brandName').value = brand.name;
        document.getElementById('brandDescription').value = brand.description || '';
        document.getElementById('brandCountry').value = brand.country || '';
        document.getElementById('brandWebsite').value = brand.website || '';
        document.getElementById('brandActive').checked = brand.isActive;
        
        if (brand.logo) {
            document.getElementById('brandLogoPreview').innerHTML = 
                `<img src="${brand.logo}" alt="Current logo">`;
        }
    } else {
        title.textContent = 'Add Brand';
        form.reset();
        document.getElementById('brandLogoPreview').innerHTML = '';
    }
    
    modal.classList.add('active');
}

function closeBrandModal() {
    document.getElementById('brandModal').classList.remove('active');
    document.getElementById('brandForm').reset();
    document.getElementById('brandLogoPreview').innerHTML = '';
    currentBrandId = null;
}

async function editBrand(id) {
    try {
        const data = await apiRequest(`/brands/${id}`);
        openBrandModal(data.data.brand);
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function handleBrandSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('name', document.getElementById('brandName').value);
    formData.append('description', document.getElementById('brandDescription').value);
    formData.append('country', document.getElementById('brandCountry').value);
    formData.append('website', document.getElementById('brandWebsite').value);
    formData.append('isActive', document.getElementById('brandActive').checked);
    
    const logoFile = document.getElementById('brandLogo').files[0];
    if (logoFile) {
        formData.append('logo', logoFile);
    }

    try {
        const endpoint = currentBrandId ? `/brands/${currentBrandId}` : '/brands';
        const method = currentBrandId ? 'PUT' : 'POST';
        
        const data = await apiUpload(endpoint, formData, method);
        
        showAlert(data.message, 'success');
        closeBrandModal();
        loadBrands();
        loadBrandsForDropdown();
        loadBrandsForFilter();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function deleteBrand(id, name) {
    if (!confirm(`Are you sure you want to delete "${name}"? This will also delete all vehicles associated with this brand.`)) {
        return;
    }

    try {
        const data = await apiRequest(`/brands/${id}`, { method: 'DELETE' });
        showAlert(data.message, 'success');
        loadBrands();
        loadVehicles();
        loadBrandsForDropdown();
        loadBrandsForFilter();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function loadBrandsForDropdown() {
    try {
        const data = await apiRequest('/brands?limit=100&isActive=true');
        const select = document.getElementById('vehicleBrand');
        select.innerHTML = '<option value="">Select Brand</option>';
        
        data.data.brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand._id;
            option.textContent = brand.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading brands for dropdown:', error);
    }
}

async function loadBrandsForFilter() {
    try {
        const data = await apiRequest('/brands?limit=100');
        const select = document.getElementById('vehicleBrandFilter');
        select.innerHTML = '<option value="">All Brands</option>';
        
        data.data.brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand._id;
            option.textContent = brand.name;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading brands for filter:', error);
    }
}

function previewImage(e, previewId, single = false) {
    const preview = document.getElementById(previewId);
    preview.innerHTML = '';
    
    const files = single ? [e.target.files[0]] : Array.from(e.target.files);
    
    files.forEach(file => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                preview.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
    });
}