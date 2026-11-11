const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get owner's vehicles
// @route   GET /api/vehicles
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add a vehicle
// @route   POST /api/vehicles
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { make, model, year, licensePlate, category, mileage, fuelType, transmission, color, engineCC } = req.body;
    
    if (!make || !model || !year || !licensePlate) {
      return res.status(400).json({ message: 'Make, model, year, and license plate are required' });
    }

    // Check for duplicate plate for this owner
    const existingVehicle = await Vehicle.findOne({ owner: req.user._id, licensePlate });
    if (existingVehicle) {
      return res.status(400).json({ message: 'Vehicle with this license plate is already registered in your garage' });
    }

    const vehicle = await Vehicle.create({
      owner: req.user._id,
      make, model, year, licensePlate, category: category || 'Sedan / Hatchback', mileage, fuelType, transmission, color, engineCC
    });
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
