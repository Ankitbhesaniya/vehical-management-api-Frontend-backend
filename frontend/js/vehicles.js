// Vehicle Management Functions

async function loadVehicles(page = 1) {
    const search = document.getElementById('vehicleSearch').value;
    const brand = document.getElementById('vehicleBrandFilter').value;
    const type = document.getElementById('vehicleTypeFilter').value;
    const fuelType = document.getElementById('vehicleFuelFilter').value;
    
    let url = `/vehicles?page=${page}&limit=9`;
    if (search) url += `&search=${search}`;
    if (brand) url += `&brand=${brand}`;
    if (type) url += `&type=${type}`;
    if (fuelType) url += `&fuelType=${fuelType}`;

    document.getElementById('vehiclesLoading').style.display = 'block';

    try {
        const data = await apiRequest(url);
        displayVehicles(data.data.vehicles);
        displayPagination('vehicles', data.data.pagination, loadVehicles);
    } catch (error) {
        showAlert(error.message, 'error');
    } finally {
        document.getElementById('vehiclesLoading').style.display = 'none';
    }
}

function displayVehicles(vehicles) {
    const grid = document.getElementById('vehiclesGrid');
    grid.innerHTML = '';

    if (vehicles.length === 0) {
        grid.innerHTML = '<div class="empty-state"><h3>No vehicles found</h3><p>Try adjusting your filters</p></div>';
        return;
    }

    vehicles.forEach(vehicle => {
        const canEdit = currentUser.role === 'ADMIN' || currentUser.role === 'DEALER';
        const canDelete = currentUser.role === 'ADMIN';

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            ${vehicle.images && vehicle.images.length > 0 
                ? `<img src="${vehicle.images[0]}" alt="${vehicle.model}">`
                : '<div style="background:#edf2f7;height:200px;border-radius:5px;display:flex;align-items:center;justify-content:center;margin-bottom:15px;color:#718096;">No Image</div>'
            }
            <h3>${vehicle.model}</h3>
            <p><strong>${vehicle.brand.name}</strong></p>
            <p>Year: ${vehicle.year} • ${vehicle.type}</p>
            <p>⛽ ${vehicle.fuelType} • ⚙️ ${vehicle.transmission}</p>
            <p style="font-size:18px;font-weight:bold;color:#667eea;">${formatCurrency(vehicle.price)}</p>
            <p>Stock: ${vehicle.stockQuantity}</p>
            <p><span class="badge ${vehicle.isActive ? 'badge-customer' : 'badge-admin'}">${vehicle.isActive ? 'Available' : 'Unavailable'}</span></p>
            <div class="card-actions">
                <button class="btn btn-primary" onclick="viewVehicle('${vehicle._id}')">View</button>
                ${canEdit ? `<button class="btn btn-secondary" onclick="editVehicle('${vehicle._id}')">Edit</button>` : ''}
                ${canDelete ? `<button class="btn btn-danger" onclick="deleteVehicle('${vehicle._id}', '${vehicle.model.replace(/'/g, "\\'")}')">Delete</button>` : ''}
            </div>
        `;
        grid.appendChild(card);
    });
}

async function viewVehicle(id) {
    try {
        const data = await apiRequest(`/vehicles/${id}`);
        const vehicle = data.data.vehicle;
        
        const modal = document.getElementById('viewVehicleModal');
        const detailsDiv = document.getElementById('vehicleDetails');
        
        detailsDiv.innerHTML = `
            ${vehicle.images && vehicle.images.length > 0 ? `
                <div class="vehicle-images">
                    ${vehicle.images.map(img => `<img src="${img}" alt="${vehicle.model}">`).join('')}
                </div>
            ` : ''}
            <h3 style="margin-top:20px;margin-bottom:15px;">${vehicle.model}</h3>
            <p style="margin-bottom:10px;"><strong>Brand:</strong> ${vehicle.brand.name}</p>
            <p style="margin-bottom:10px;"><strong>Year:</strong> ${vehicle.year}</p>
            <p style="margin-bottom:10px;"><strong>Type:</strong> ${vehicle.type}</p>
            <p style="margin-bottom:10px;"><strong>Fuel Type:</strong> ${vehicle.fuelType}</p>
            <p style="margin-bottom:10px;"><strong>Transmission:</strong> ${vehicle.transmission}</p>
            <p style="margin-bottom:10px;font-size:24px;font-weight:bold;color:#667eea;"><strong>Price:</strong> ${formatCurrency(vehicle.price)}</p>
            <p style="margin-bottom:10px;"><strong>Stock:</strong> ${vehicle.stockQuantity} units</p>
            ${vehicle.description ? `<p style="margin-bottom:10px;"><strong>Description:</strong> ${vehicle.description}</p>` : ''}
            ${vehicle.colors && vehicle.colors.length > 0 ? `<p style="margin-bottom:10px;"><strong>Colors:</strong> ${vehicle.colors.join(', ')}</p>` : ''}
            <p style="margin-bottom:10px;"><strong>Status:</strong> <span class="badge ${vehicle.isActive ? 'badge-customer' : 'badge-admin'}">${vehicle.isActive ? 'Available' : 'Unavailable'}</span></p>
            <p style="margin-bottom:10px;"><strong>Created:</strong> ${formatDate(vehicle.createdAt)}</p>
            
            ${vehicle.specifications ? `
                <h4 style="margin-top:20px;margin-bottom:10px;">Specifications</h4>
                <div class="specs-grid">
                    ${vehicle.specifications.engine ? `<div class="spec-item"><span class="spec-label">Engine:</span><span class="spec-value">${vehicle.specifications.engine}</span></div>` : ''}
                    ${vehicle.specifications.power ? `<div class="spec-item"><span class="spec-label">Power:</span><span class="spec-value">${vehicle.specifications.power}</span></div>` : ''}
                    ${vehicle.specifications.torque ? `<div class="spec-item"><span class="spec-label">Torque:</span><span class="spec-value">${vehicle.specifications.torque}</span></div>` : ''}
                    ${vehicle.specifications.mileage ? `<div class="spec-item"><span class="spec-label">Mileage:</span><span class="spec-value">${vehicle.specifications.mileage}</span></div>` : ''}
                    ${vehicle.specifications.seatingCapacity ? `<div class="spec-item"><span class="spec-label">Seating:</span><span class="spec-value">${vehicle.specifications.seatingCapacity} persons</span></div>` : ''}
                    ${vehicle.specifications.fuelTankCapacity ? `<div class="spec-item"><span class="spec-label">Fuel Tank:</span><span class="spec-value">${vehicle.specifications.fuelTankCapacity}</span></div>` : ''}
                    ${vehicle.specifications.bootSpace ? `<div class="spec-item"><span class="spec-label">Boot Space:</span><span class="spec-value">${vehicle.specifications.bootSpace}</span></div>` : ''}
                </div>
            ` : ''}
        `;
        
        modal.classList.add('active');
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function closeViewVehicleModal() {
    document.getElementById('viewVehicleModal').classList.remove('active');
}

function openVehicleModal(vehicle = null) {
    currentVehicleId = vehicle ? vehicle._id : null;
    const modal = document.getElementById('vehicleModal');
    const title = document.getElementById('vehicleModalTitle');
    const form = document.getElementById('vehicleForm');
    
    if (vehicle) {
        title.textContent = 'Edit Vehicle';
        document.getElementById('vehicleBrand').value = vehicle.brand._id || vehicle.brand;
        document.getElementById('vehicleModel').value = vehicle.model;
        document.getElementById('vehicleYear').value = vehicle.year;
        document.getElementById('vehicleType').value = vehicle.type;
        document.getElementById('vehicleFuelType').value = vehicle.fuelType;
        document.getElementById('vehicleTransmission').value = vehicle.transmission;
        document.getElementById('vehiclePrice').value = vehicle.price;
        document.getElementById('vehicleDescription').value = vehicle.description || '';
        document.getElementById('vehicleStock').value = vehicle.stockQuantity;
        document.getElementById('vehicleActive').checked = vehicle.isActive;
        
        if (vehicle.images && vehicle.images.length > 0) {
            const preview = document.getElementById('vehicleImagesPreview');
            preview.innerHTML = vehicle.images.map(img => 
                `<img src="${img}" alt="Vehicle image">`
            ).join('');
        }
    } else {
        title.textContent = 'Add Vehicle';
        form.reset();
        document.getElementById('vehicleImagesPreview').innerHTML = '';
        document.getElementById('vehicleYear').value = new Date().getFullYear();
    }
    
    modal.classList.add('active');
}

function closeVehicleModal() {
    document.getElementById('vehicleModal').classList.remove('active');
    document.getElementById('vehicleForm').reset();
    document.getElementById('vehicleImagesPreview').innerHTML = '';
    currentVehicleId = null;
}

async function editVehicle(id) {
    try {
        const data = await apiRequest(`/vehicles/${id}`);
        openVehicleModal(data.data.vehicle);
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function handleVehicleSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('brand', document.getElementById('vehicleBrand').value);
    formData.append('model', document.getElementById('vehicleModel').value);
    formData.append('year', document.getElementById('vehicleYear').value);
    formData.append('type', document.getElementById('vehicleType').value);
    formData.append('fuelType', document.getElementById('vehicleFuelType').value);
    formData.append('transmission', document.getElementById('vehicleTransmission').value);
    formData.append('price', document.getElementById('vehiclePrice').value);
    formData.append('description', document.getElementById('vehicleDescription').value);
    formData.append('stockQuantity', document.getElementById('vehicleStock').value);
    formData.append('isActive', document.getElementById('vehicleActive').checked);
    
    const imageFiles = document.getElementById('vehicleImages').files;
    for (let i = 0; i < imageFiles.length; i++) {
        formData.append('images', imageFiles[i]);
    }

    try {
        const endpoint = currentVehicleId ? `/vehicles/${currentVehicleId}` : '/vehicles';
        const method = currentVehicleId ? 'PUT' : 'POST';
        
        const data = await apiUpload(endpoint, formData, method);
        
        showAlert(data.message, 'success');
        closeVehicleModal();
        loadVehicles();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

async function deleteVehicle(id, model) {
    if (!confirm(`Are you sure you want to delete "${model}"?`)) {
        return;
    }

    try {
        const data = await apiRequest(`/vehicles/${id}`, { method: 'DELETE' });
        showAlert(data.message, 'success');
        loadVehicles();
    } catch (error) {
        showAlert(error.message, 'error');
    }
}

function displayPagination(type, pagination, loadFunction) {
    const container = document.getElementById(`${type}Pagination`);
    container.innerHTML = '';

    if (pagination.pages <= 1) return;

    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '← Previous';
    prevBtn.disabled = pagination.page === 1;
    prevBtn.onclick = () => loadFunction(pagination.page - 1);
    container.appendChild(prevBtn);

    // Page numbers
    for (let i = 1; i <= pagination.pages; i++) {
        if (
            i === 1 ||
            i === pagination.pages ||
            (i >= pagination.page - 1 && i <= pagination.page + 1)
        ) {
            const pageBtn = document.createElement('button');
            pageBtn.textContent = i;
            pageBtn.className = i === pagination.page ? 'active' : '';
            pageBtn.onclick = () => loadFunction(i);
            container.appendChild(pageBtn);
        } else if (
            i === pagination.page - 2 ||
            i === pagination.page + 2
        ) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.style.padding = '0 10px';
            container.appendChild(ellipsis);
        }
    }

    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next →';
    nextBtn.disabled = pagination.page === pagination.pages;
    nextBtn.onclick = () => loadFunction(pagination.page + 1);
    container.appendChild(nextBtn);
}