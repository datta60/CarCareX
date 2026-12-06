const express = require('express');
const router = express.Router();
const { VEHICLE_CATEGORIES, VEHICLE_CATALOGUE } = require('../data/vehicleCatalogue');
const { SERVICE_CATALOGUE, SERVICE_OFFERS, calculateEstimatedPrice } = require('../data/serviceCatalogue');
const { PARTS_CATALOGUE } = require('../data/partsCatalogue');
const CatalogueItem = require('../models/CatalogueItem');
const { protect, admin } = require('../middleware/authMiddleware');

const loadOverrides = async (type) => {
  try {
    return await CatalogueItem.find({ type }).lean();
  } catch {
    return [];
  }
};

// @desc    Get vehicle brands, models, and categories
// @route   GET /api/catalogue/vehicles
// @access  Public
router.get('/vehicles', (req, res) => {
  try {
    res.json({
      categories: VEHICLE_CATEGORIES,
      brands: VEHICLE_CATALOGUE,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get service catalogue with pricing, symptoms & admin overrides
// @route   GET /api/catalogue/services
// @access  Public
router.get('/services', async (req, res) => {
  try {
    const overrides = await loadOverrides('service');
    const overrideMap = new Map(overrides.map((o) => [o.itemId, o]));
    const matchedIds = new Set();

    const merged = SERVICE_CATALOGUE.map((cat) => {
      const updatedServices = (cat.services || [])
        .map((svc) => {
          const ov = overrideMap.get(svc.id);
          if (ov) {
            matchedIds.add(svc.id);
            if (ov.data?.deleted) return null;
            return { ...svc, ...ov.data, id: svc.id };
          }
          return svc;
        })
        .filter(Boolean);
      return { ...cat, services: updatedServices };
    });

    // Append newly created Admin services to their target category
    overrides.forEach((ov) => {
      if (matchedIds.has(ov.itemId) || ov.data?.deleted) return;
      const targetCatId = ov.categoryId || ov.data?.categoryId || 'general_servicing';
      const targetCat = merged.find((c) => c.id === targetCatId) || merged[0];
      if (targetCat) {
        targetCat.services.push({ ...ov.data, id: ov.itemId });
      }
    });

    res.json(merged);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add a new service card (System Admin only)
// @route   POST /api/catalogue/services
// @access  Private (System Admin)
router.post('/services', protect, admin, async (req, res) => {
  try {
    const {
      name,
      categoryId = 'general_servicing',
      pricingType = 'fixed',
      pricingByVehicle = {},
      partsIncluded = false,
      partsNote = '',
      inclusions = [],
      exclusions = [],
      imageUrl = '',
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Service name is required' });
    }

    const itemId = `svc_${Date.now()}`;
    const doc = await CatalogueItem.create({
      type: 'service',
      itemId,
      categoryId,
      updatedBy: req.user._id,
      data: {
        id: itemId,
        categoryId,
        name: String(name).trim(),
        pricingType,
        pricingByVehicle,
        partsIncluded: Boolean(partsIncluded),
        partsNote: String(partsNote || '').trim(),
        inclusions: Array.isArray(inclusions) ? inclusions : [],
        exclusions: Array.isArray(exclusions) ? exclusions : [],
        imageUrl: String(imageUrl || '').trim(),
        source: { name: 'Speed Auto Care', researchDate: 'Dec 2026' },
      },
    });

    res.status(201).json(doc.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a service card's details, photo, or pricing (System Admin only)
// @route   PUT /api/catalogue/services/:id
// @access  Private (System Admin)
router.put('/services/:id', protect, admin, async (req, res) => {
  try {
    const itemId = req.params.id;
    const existingOv = await CatalogueItem.findOne({ type: 'service', itemId }).lean();
    let baseSvc = null;
    let baseCatId = '';
    for (const cat of SERVICE_CATALOGUE) {
      const found = (cat.services || []).find((s) => s.id === itemId);
      if (found) {
        baseSvc = found;
        baseCatId = cat.id;
        break;
      }
    }

    if (!baseSvc && !existingOv) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const prevData = existingOv?.data || baseSvc || {};
    const nextCatId = req.body.categoryId || existingOv?.categoryId || baseCatId || 'general_servicing';
    const nextData = {
      ...prevData,
      ...req.body,
      id: itemId,
      categoryId: nextCatId,
    };

    const updated = await CatalogueItem.findOneAndUpdate(
      { type: 'service', itemId },
      {
        $set: {
          categoryId: nextCatId,
          data: nextData,
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    res.json(updated.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a service card (System Admin only)
// @route   DELETE /api/catalogue/services/:id
// @access  Private (System Admin)
router.delete('/services/:id', protect, admin, async (req, res) => {
  try {
    const itemId = req.params.id;
    const existingOv = await CatalogueItem.findOne({ type: 'service', itemId }).lean();
    let baseSvc = null;
    let baseCatId = '';
    for (const cat of SERVICE_CATALOGUE) {
      const found = (cat.services || []).find((s) => s.id === itemId);
      if (found) {
        baseSvc = found;
        baseCatId = cat.id;
        break;
      }
    }

    if (!baseSvc && !existingOv) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const prevData = existingOv?.data || baseSvc || {};
    await CatalogueItem.findOneAndUpdate(
      { type: 'service', itemId },
      {
        $set: {
          categoryId: existingOv?.categoryId || baseCatId || 'general_servicing',
          data: { ...prevData, id: itemId, deleted: true },
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Service deleted successfully', id: itemId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get featured seasonal & hybrid service packages + admin overrides
// @route   GET /api/catalogue/offers
// @access  Public
router.get('/offers', async (req, res) => {
  try {
    const overrides = await loadOverrides('offer');
    const overrideMap = new Map(overrides.map((o) => [o.itemId, o]));
    const matchedIds = new Set();

    const merged = SERVICE_OFFERS.map((offer) => {
      const ov = overrideMap.get(offer.id);
      if (ov) {
        matchedIds.add(offer.id);
        if (ov.data?.deleted) return null;
        return { ...offer, ...ov.data, id: offer.id };
      }
      return offer;
    }).filter(Boolean);

    overrides.forEach((ov) => {
      if (!matchedIds.has(ov.itemId) && !ov.data?.deleted) {
        merged.push({ ...ov.data, id: ov.itemId });
      }
    });

    res.json(merged);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add a new offer card (System Admin only)
// @route   POST /api/catalogue/offers
// @access  Private (System Admin)
router.post('/offers', protect, admin, async (req, res) => {
  try {
    const {
      title,
      badge = 'Special Offer',
      subtitle = '',
      priceDisplay = '',
      description = '',
      imageUrl = '',
      highlights = [],
      serviceId = 'hybrid_battery_service',
      categoryId = 'hybrid_ev',
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: 'Offer title is required' });
    }

    const itemId = `offer_${Date.now()}`;
    const doc = await CatalogueItem.create({
      type: 'offer',
      itemId,
      categoryId,
      updatedBy: req.user._id,
      data: {
        id: itemId,
        title: String(title).trim(),
        badge: String(badge || 'Special Offer').trim(),
        subtitle: String(subtitle || '').trim(),
        priceDisplay: String(priceDisplay || '').trim(),
        description: String(description || '').trim(),
        imageUrl: String(imageUrl || '').trim(),
        highlights: Array.isArray(highlights) ? highlights : [],
        serviceId,
        categoryId,
      },
    });

    res.status(201).json(doc.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update an offer card (System Admin only)
// @route   PUT /api/catalogue/offers/:id
// @access  Private (System Admin)
router.put('/offers/:id', protect, admin, async (req, res) => {
  try {
    const itemId = req.params.id;
    const existingOv = await CatalogueItem.findOne({ type: 'offer', itemId }).lean();
    const baseOffer = SERVICE_OFFERS.find((o) => o.id === itemId);

    if (!baseOffer && !existingOv) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    const prevData = existingOv?.data || baseOffer || {};
    const nextData = { ...prevData, ...req.body, id: itemId };

    const updated = await CatalogueItem.findOneAndUpdate(
      { type: 'offer', itemId },
      {
        $set: {
          categoryId: nextData.categoryId || '',
          data: nextData,
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    res.json(updated.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete an offer card (System Admin only)
// @route   DELETE /api/catalogue/offers/:id
// @access  Private (System Admin)
router.delete('/offers/:id', protect, admin, async (req, res) => {
  try {
    const itemId = req.params.id;
    const existingOv = await CatalogueItem.findOne({ type: 'offer', itemId }).lean();
    const baseOffer = SERVICE_OFFERS.find((o) => o.id === itemId);

    if (!baseOffer && !existingOv) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    const prevData = existingOv?.data || baseOffer || {};
    await CatalogueItem.findOneAndUpdate(
      { type: 'offer', itemId },
      {
        $set: {
          categoryId: existingOv?.categoryId || '',
          data: { ...prevData, id: itemId, deleted: true },
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Offer deleted successfully', id: itemId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get parts inventory + admin overrides
// @route   GET /api/catalogue/parts
// @access  Public
router.get('/parts', async (req, res) => {
  try {
    const overrides = await loadOverrides('part');
    const overrideMap = new Map(overrides.map((o) => [o.itemId, o]));
    const matchedIds = new Set();

    const merged = PARTS_CATALOGUE.map((part) => {
      const ov = overrideMap.get(part.id);
      if (ov) {
        matchedIds.add(part.id);
        if (ov.data?.deleted) return null;
        return { ...part, ...ov.data, id: part.id };
      }
      return part;
    }).filter(Boolean);

    overrides.forEach((ov) => {
      if (!matchedIds.has(ov.itemId) && !ov.data?.deleted) {
        merged.push({ ...ov.data, id: ov.itemId });
      }
    });

    res.json(merged);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add a new part card (System Admin only)
// @route   POST /api/catalogue/parts
// @access  Private (System Admin)
router.post('/parts', protect, admin, async (req, res) => {
  try {
    const {
      name,
      category = 'Hybrid Powertrain',
      condition = 'Genuine',
      description = '',
      imageUrl = '',
      priceDisplay = '',
      serviceId = 'hybrid_battery_service',
      categoryId = 'hybrid_ev',
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Part name is required' });
    }

    const itemId = `part_${Date.now()}`;
    const doc = await CatalogueItem.create({
      type: 'part',
      itemId,
      categoryId,
      updatedBy: req.user._id,
      data: {
        id: itemId,
        name: String(name).trim(),
        category: String(category || 'General Parts').trim(),
        condition: String(condition || 'Genuine').trim(),
        description: String(description || '').trim(),
        imageUrl: String(imageUrl || '').trim(),
        priceDisplay: String(priceDisplay || '').trim(),
        serviceId,
        categoryId,
      },
    });

    res.status(201).json(doc.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a part card (System Admin only)
// @route   PUT /api/catalogue/parts/:id
// @access  Private (System Admin)
router.put('/parts/:id', protect, admin, async (req, res) => {
  try {
    const itemId = req.params.id;
    const existingOv = await CatalogueItem.findOne({ type: 'part', itemId }).lean();
    const basePart = PARTS_CATALOGUE.find((p) => p.id === itemId);

    if (!basePart && !existingOv) {
      return res.status(404).json({ message: 'Part not found' });
    }

    const prevData = existingOv?.data || basePart || {};
    const nextData = { ...prevData, ...req.body, id: itemId };

    const updated = await CatalogueItem.findOneAndUpdate(
      { type: 'part', itemId },
      {
        $set: {
          categoryId: nextData.categoryId || '',
          data: nextData,
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    res.json(updated.data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a part card (System Admin only)
// @route   DELETE /api/catalogue/parts/:id
// @access  Private (System Admin)
router.delete('/parts/:id', protect, admin, async (req, res) => {
  try {
    const itemId = req.params.id;
    const existingOv = await CatalogueItem.findOne({ type: 'part', itemId }).lean();
    const basePart = PARTS_CATALOGUE.find((p) => p.id === itemId);

    if (!basePart && !existingOv) {
      return res.status(404).json({ message: 'Part not found' });
    }

    const prevData = existingOv?.data || basePart || {};
    await CatalogueItem.findOneAndUpdate(
      { type: 'part', itemId },
      {
        $set: {
          categoryId: existingOv?.categoryId || '',
          data: { ...prevData, id: itemId, deleted: true },
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Part deleted successfully', id: itemId });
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
