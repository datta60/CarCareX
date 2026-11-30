const express = require('express');
const router = express.Router();
const { VEHICLE_CATEGORIES, VEHICLE_CATALOGUE } = require('../data/vehicleCatalogue');
const { SERVICE_CATALOGUE, SERVICE_OFFERS, calculateEstimatedPrice, getServiceById } = require('../data/serviceCatalogue');

// @desc    Get vehicle brands, models, and categories
// @route   GET /api/catalogue/vehicles
// @access  Public
router.get('/vehicles', (req, res) => {
  try {
    res.json({
      categories: VEHICLE_CATEGORIES,
      brands: VEHICLE_CATALOGUE
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get service catalogue with pricing and symptoms
// @route   GET /api/catalogue/services
// @access  Public
router.get('/services', (req, res) => {
  try {
    res.json(SERVICE_CATALOGUE);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get featured seasonal & hybrid service packages
// @route   GET /api/catalogue/offers
// @access  Public
router.get('/offers', (req, res) => {
  try {
    res.json(SERVICE_OFFERS);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Calculate trusted estimate for a given service & vehicle category
// @route   POST /api/catalogue/estimate
// @access  Public
router.post('/estimate', (req, res) => {
  try {
    const { serviceId, vehicleCategory } = req.body;
    if (!serviceId) {
      return res.status(400).json({ message: 'Service ID is required' });
    }

    const estimate = calculateEstimatedPrice(serviceId, vehicleCategory || 'Sedan / Hatchback');
    if (!estimate) {
      return res.status(404).json({ message: 'Service not found in catalogue' });
    }

    res.json(estimate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
