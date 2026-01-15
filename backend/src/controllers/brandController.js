import Brand from '../models/Brand.js';
import Vehicle from '../models/Vehicle.js';
import { NotFoundError, ConflictError } from '../utils/errorResponse.js';
import { deleteFile, deleteMultipleFiles, getFileUrl } from '../utils/fileUpload.js';

// @desc    Create brand
// @route   POST /api/brands
// @access  Private (ADMIN, DEALER)
export const createBrand = async (req, res, next) => {
  try {
    const brandData = {
      ...req.body,
      createdBy: req.user.id
    };

    // Convert isActive string to boolean
    if (typeof brandData.isActive === 'string') {
      brandData.isActive = brandData.isActive === 'true';
    }

    // Add logo if uploaded
    if (req.file) {
      brandData.logo = req.file.path;
    }

    const brand = await Brand.create(brandData);

    // Populate and convert to object
    const populatedBrand = await Brand.findById(brand._id)
      .populate('createdBy', 'name email');
    
    const brandObj = populatedBrand.toObject();

    // Get logo URL
    if (brandObj.logo) {
      brandObj.logo = getFileUrl(req, brandObj.logo);
    }

    res.status(201).json({
      status: 'success',
      message: 'Brand created successfully',
      data: { brand: brandObj }
    });
  } catch (error) {
    // Delete uploaded file if brand creation fails
    if (req.file) {
      deleteFile(req.file.path);
    }
    next(error);
  }
};

// @desc    Get all brands
// @route   GET /api/brands
// @access  Public
export const getAllBrands = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, isActive } = req.query;

    const query = {};

    // Search filter
    if (search) {
      query.$text = { $search: search };
    }

    // Active filter
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: { path: 'createdBy', select: 'name email' }
    };

    const brands = await Brand.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit)
      .skip((options.page - 1) * options.limit);

    const total = await Brand.countDocuments(query);

    // Add logo URLs
    const brandsWithUrls = brands.map(brand => {
      const brandObj = brand.toObject();
      if (brandObj.logo) {
        brandObj.logo = getFileUrl(req, brandObj.logo);
      }
      return brandObj;
    });

    res.status(200).json({
      status: 'success',
      data: {
        brands: brandsWithUrls,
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

// @desc    Get single brand
// @route   GET /api/brands/:id
// @access  Public
export const getBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate({
        path: 'vehicles',
        match: { isActive: true },
        select: 'model year type price images'
      });

    if (!brand) {
      throw new NotFoundError('Brand not found');
    }

    const brandObj = brand.toObject();
    
    // Add logo URL
    if (brandObj.logo) {
      brandObj.logo = getFileUrl(req, brandObj.logo);
    }

    // Add vehicle image URLs
    if (brandObj.vehicles && brandObj.vehicles.length > 0) {
      brandObj.vehicles = brandObj.vehicles.map(vehicle => {
        if (vehicle.images && vehicle.images.length > 0) {
          vehicle.images = vehicle.images.map(img => getFileUrl(req, img));
        }
        return vehicle;
      });
    }

    res.status(200).json({
      status: 'success',
      data: { brand: brandObj }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update brand
// @route   PUT /api/brands/:id
// @access  Private (ADMIN, DEALER)
export const updateBrand = async (req, res, next) => {
  try {
    let brand = await Brand.findById(req.params.id);

    if (!brand) {
      if (req.file) {
        deleteFile(req.file.path);
      }
      throw new NotFoundError('Brand not found');
    }

    // Convert isActive string to boolean
    if (typeof req.body.isActive === 'string') {
      req.body.isActive = req.body.isActive === 'true';
    }

    // Handle logo update
    if (req.file) {
      // Delete old logo
      if (brand.logo) {
        deleteFile(brand.logo);
      }
      req.body.logo = req.file.path;
    }

    brand = await Brand.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    // Add logo URL
    if (brand.logo) {
      brand.logo = getFileUrl(req, brand.logo);
    }

    res.status(200).json({
      status: 'success',
      message: 'Brand updated successfully',
      data: { brand }
    });
  } catch (error) {
    if (req.file) {
      deleteFile(req.file.path);
    }
    next(error);
  }
};

// @desc    Delete brand (cascade delete vehicles)
// @route   DELETE /api/brands/:id
// @access  Private (ADMIN only)
export const deleteBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) {
      throw new NotFoundError('Brand not found');
    }

    // Get all vehicles of this brand
    const vehicles = await Vehicle.find({ brand: req.params.id });

    // Delete all vehicle images
    vehicles.forEach(vehicle => {
      if (vehicle.images && vehicle.images.length > 0) {
        deleteMultipleFiles(vehicle.images);
      }
    });

    // Delete all vehicles of this brand
    await Vehicle.deleteMany({ brand: req.params.id });

    // Delete brand logo
    if (brand.logo) {
      deleteFile(brand.logo);
    }

    // Delete brand
    await Brand.findByIdAndDelete(req.params.id);

    res.status(200).json({
      status: 'success',
      message: 'Brand and all associated vehicles deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};