import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: [true, 'Brand is required']
  },
  model: {
    type: String,
    required: [true, 'Model name is required'],
    trim: true,
    minlength: [2, 'Model name must be at least 2 characters'],
    maxlength: [100, 'Model name cannot exceed 100 characters']
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  type: {
    type: String,
    enum: ['SUV', 'SEDAN', 'HATCHBACK', 'COUPE', 'CONVERTIBLE', 'TRUCK', 'VAN', 'WAGON', 'OTHER'],
    required: [true, 'Vehicle type is required']
  },
  fuelType: {
    type: String,
    enum: ['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID', 'CNG', 'LPG'],
    required: [true, 'Fuel type is required']
  },
  transmission: {
    type: String,
    enum: ['MANUAL', 'AUTOMATIC', 'CVT', 'DCT'],
    required: [true, 'Transmission type is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  specifications: {
    engine: String,
    power: String,
    torque: String,
    mileage: String,
    seatingCapacity: Number,
    fuelTankCapacity: String,
    bootSpace: String
  },
  images: [{
    type: String
  }],
  colors: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  stockQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Stock quantity cannot be negative']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for search and performance
vehicleSchema.index({ brand: 1, model: 1 });
vehicleSchema.index({ model: 'text', description: 'text' });
vehicleSchema.index({ price: 1, year: -1 });
vehicleSchema.index({ isActive: 1 });

// Compound unique index for brand and model combination
vehicleSchema.index({ brand: 1, model: 1, year: 1 }, { unique: true });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;