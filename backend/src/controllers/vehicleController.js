import Vehicle from '../models/Vehicle.js';
import Brand from '../models/Brand.js';
import { NotFoundError } from '../utils/errorResponse.js';
import { deleteFile, deleteMultipleFiles, getFileUrl, getMultipleFileUrls } from '../utils/fileUpload.js';

// @desc    Create vehicle
// @route   POST /api/vehicles
// @access  Private (ADMIN, DEALER)
export const createVehicle = async (req, res, next) => {
  try {
    // Verify brand exists
    const brand = await Brand.findById(req.body.brand);
    if (!brand) {
      if (req.files && req.files.length > 0) {
        deleteMultipleFiles(req.files.map(f => f.path));
      }
      throw new NotFoundError('Brand not found');
    }

    const vehicleData = {
      ...req.body,
      createdBy: req.user.id
    };

    // Convert isActive string to boolean
    if (typeof vehicleData.isActive === 'string') {
      vehicleData.isActive = vehicleData.isActive === 'true';
    }

    // Add images if uploaded
    if (req.files && req.files.length > 0) {
      vehicleData.images = req.files.map(file => file.path);
    }

    const vehicle = await Vehicle.create(vehicleData);

    const populatedVehicle = await Vehicle.findById(vehicle._id)
      .populate('brand', 'name logo')
      .populate('createdBy', 'name email');

    // Convert to object and add URLs
    const vehicleObj = populatedVehicle.toObject();
    if (vehicleObj.images && vehicleObj.images.length > 0) {
      vehicleObj.images = getMultipleFileUrls(req, vehicleObj.images);
    }
    if (vehicleObj.brand && vehicleObj.brand.logo) {
      vehicleObj.brand.logo = getFileUrl(req, vehicleObj.brand.logo);
    }

    res.status(201).json({
      status: 'success',
      message: 'Vehicle created successfully',
      data: { vehicle: vehicleObj }
    });
  } catch (error) {
    if (req.files && req.files.length > 0) {
      deleteMultipleFiles(req.files.map(f => f.path));
    }
    next(error);
  }
};

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Public
export const getAllVehicles = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      brand, 
      type, 
      fuelType,
      minPrice,
      maxPrice,
      year,
      isActive 
    } = req.query;

    const query = {};

    // Search filter
    if (search) {
      query.$text = { $search: search };
    }

    // Brand filter
    if (brand) {
      query.brand = brand;
    }

    // Type filter
    if (type) {
      query.type = type;
    }

    // Fuel type filter
    if (fuelType) {
      query.fuelType = fuelType;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Year filter
    if (year) {
      query.year = parseInt(year);
    }

    // Active filter
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 }
    };

    const vehicles = await Vehicle.find(query)
      .populate('brand', 'name logo country')
      .populate('createdBy', 'name email')
      .sort(options.sort)
      .limit(options.limit)
      .skip((options.page - 1) * options.limit);

    const total = await Vehicle.countDocuments(query);

    // Add image URLs
    const vehiclesWithUrls = vehicles.map(vehicle => {
      const vehicleObj = vehicle.toObject();
      if (vehicleObj.images && vehicleObj.images.length > 0) {
        vehicleObj.images = getMultipleFileUrls(req, vehicleObj.images);
      }
      if (vehicleObj.brand && vehicleObj.brand.logo) {
        vehicleObj.brand.logo = getFileUrl(req, vehicleObj.brand.logo);
      }
      return vehicleObj;
    });

    res.status(200).json({
      status: 'success',
      data: {
        vehicles: vehiclesWithUrls,
        pagination: {
          page: options.page,
          limit: options.limit,
          total,
          pages: Math.ceil(total / options.limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
// @access  Public
export const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('brand', 'name logo description country website')
      .populate('createdBy', 'name email');

    if (!vehicle) {
      throw new NotFoundError('Vehicle not found');
    }

    const vehicleObj = vehicle.toObject();
    
    // Add image URLs
    if (vehicleObj.images && vehicleObj.images.length > 0) {
      vehicleObj.images = getMultipleFileUrls(req, vehicleObj.images);
    }
    
    // Add brand logo URL
    if (vehicleObj.brand && vehicleObj.brand.logo) {
      vehicleObj.brand.logo = getFileUrl(req, vehicleObj.brand.logo);
    }

    res.status(200).json({
      status: 'success',
      data: { vehicle: vehicleObj }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private (ADMIN, DEALER)
export const updateVehicle = async (req, res, next) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      if (req.files && req.files.length > 0) {
        deleteMultipleFiles(req.files.map(f => f.path));
      }
      throw new NotFoundError('Vehicle not found');
    }

    // Verify brand if being updated
    if (req.body.brand) {
      const brand = await Brand.findById(req.body.brand);
      if (!brand) {
        if (req.files && req.files.length > 0) {
          deleteMultipleFiles(req.files.map(f => f.path));
        }
        throw new NotFoundError('Brand not found');
      }
    }

    // Convert isActive string to boolean
    if (typeof req.body.isActive === 'string') {
      req.body.isActive = req.body.isActive === 'true';
    }

    // Handle image updates
    if (req.files && req.files.length > 0) {
      // Delete old images
      if (vehicle.images && vehicle.images.length > 0) {
        deleteMultipleFiles(vehicle.images);
      }
      req.body.images = req.files.map(file => file.path);
    }

    vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('brand', 'name logo')
      .populate('createdBy', 'name email');

    const vehicleObj = vehicle.toObject();
    
    // Add image URLs
    if (vehicleObj.images && vehicleObj.images.length > 0) {
      vehicleObj.images = getMultipleFileUrls(req, vehicleObj.images);
    }
    
    // Add brand logo URL
    if (vehicleObj.brand && vehicleObj.brand.logo) {
      vehicleObj.brand.logo = getFileUrl(req, vehicleObj.brand.logo);
    }

    res.status(200).json({
      status: 'success',
      message: 'Vehicle updated successfully',
      data: { vehicle: vehicleObj }
    });
  } catch (error) {
    if (req.files && req.files.length > 0) {
      deleteMultipleFiles(req.files.map(f => f.path));
    }
    next(error);
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private (ADMIN only)
export const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      throw new NotFoundError('Vehicle not found');
    }

    // Delete vehicle images
    if (vehicle.images && vehicle.images.length > 0) {
      deleteMultipleFiles(vehicle.images);
    }

    // Delete vehicle (brand is not affected)
    await Vehicle.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Vehicle deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};