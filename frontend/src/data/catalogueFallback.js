// Pre-loaded Bangladesh Vehicle and Service Catalogues for Instant UI Response & Offline Fallback

export const DEFAULT_VEHICLE_CATEGORIES = [
  'Sedan / Hatchback',
  'SUV / Crossover',
  'Microbus / MPV',
  'Luxury / Premium'
];

export const DEFAULT_VEHICLE_CATALOGUE = [
  {
    brand: 'Toyota',
    popular: true,
    models: [
      { name: 'Allion', category: 'Sedan / Hatchback' },
      { name: 'Premio', category: 'Sedan / Hatchback' },
      { name: 'Corolla / Axio', category: 'Sedan / Hatchback' },
      { name: 'Corolla Cross', category: 'SUV / Crossover' },
      { name: 'Fielder', category: 'Sedan / Hatchback' },
      { name: 'Aqua', category: 'Sedan / Hatchback' },
      { name: 'Yaris / Vitz', category: 'Sedan / Hatchback' },
      { name: 'Camry', category: 'Sedan / Hatchback' },
      { name: 'Crown', category: 'Luxury / Premium' },
      { name: 'Harrier', category: 'SUV / Crossover' },
      { name: 'RAV4', category: 'SUV / Crossover' },
      { name: 'C-HR', category: 'SUV / Crossover' },
      { name: 'Rush', category: 'SUV / Crossover' },
      { name: 'Prado (Land Cruiser Prado)', category: 'SUV / Crossover' },
      { name: 'Land Cruiser', category: 'SUV / Crossover' },
      { name: 'Noah', category: 'Microbus / MPV' },
      { name: 'Voxy', category: 'Microbus / MPV' },
      { name: 'Esquire', category: 'Microbus / MPV' },
      { name: 'HiAce', category: 'Microbus / MPV' },
      { name: 'Alphard / Vellfire', category: 'Luxury / Premium' },
      { name: 'Hilux', category: 'SUV / Crossover' },
      { name: 'Other Toyota Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Honda',
    popular: true,
    models: [
      { name: 'Civic', category: 'Sedan / Hatchback' },
      { name: 'City', category: 'Sedan / Hatchback' },
      { name: 'Accord', category: 'Sedan / Hatchback' },
      { name: 'Fit / Jazz', category: 'Sedan / Hatchback' },
      { name: 'Grace', category: 'Sedan / Hatchback' },
      { name: 'Vezel / HR-V', category: 'SUV / Crossover' },
      { name: 'CR-V', category: 'SUV / Crossover' },
      { name: 'Stepwgn', category: 'Microbus / MPV' },
      { name: 'Other Honda Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Nissan',
    popular: true,
    models: [
      { name: 'Sunny', category: 'Sedan / Hatchback' },
      { name: 'Bluebird Sylphy', category: 'Sedan / Hatchback' },
      { name: 'Tiida / Latio', category: 'Sedan / Hatchback' },
      { name: 'Note', category: 'Sedan / Hatchback' },
      { name: 'X-Trail', category: 'SUV / Crossover' },
      { name: 'Juke', category: 'SUV / Crossover' },
      { name: 'Patrol', category: 'SUV / Crossover' },
      { name: 'Serena', category: 'Microbus / MPV' },
      { name: 'Urvan', category: 'Microbus / MPV' },
      { name: 'Other Nissan Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Suzuki',
    popular: true,
    models: [
      { name: 'Swift', category: 'Sedan / Hatchback' },
      { name: 'Alto / Alto K10', category: 'Sedan / Hatchback' },
      { name: 'Wagon R', category: 'Sedan / Hatchback' },
      { name: 'Ciaz', category: 'Sedan / Hatchback' },
      { name: 'Baleno', category: 'Sedan / Hatchback' },
      { name: 'Vitara / Grand Vitara', category: 'SUV / Crossover' },
      { name: 'Jimny', category: 'SUV / Crossover' },
      { name: 'Every', category: 'Microbus / MPV' },
      { name: 'Other Suzuki Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Mitsubishi',
    popular: true,
    models: [
      { name: 'Lancer', category: 'Sedan / Hatchback' },
      { name: 'Attrage / Mirage', category: 'Sedan / Hatchback' },
      { name: 'Pajero / Pajero Sport', category: 'SUV / Crossover' },
      { name: 'Outlander', category: 'SUV / Crossover' },
      { name: 'Eclipse Cross', category: 'SUV / Crossover' },
      { name: 'Xpander', category: 'Microbus / MPV' },
      { name: 'Delica', category: 'Microbus / MPV' },
      { name: 'Other Mitsubishi Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Hyundai',
    popular: true,
    models: [
      { name: 'Elantra', category: 'Sedan / Hatchback' },
      { name: 'Sonata', category: 'Sedan / Hatchback' },
      { name: 'Accent', category: 'Sedan / Hatchback' },
      { name: 'i10 / i20', category: 'Sedan / Hatchback' },
      { name: 'Tucson', category: 'SUV / Crossover' },
      { name: 'Santa Fe', category: 'SUV / Crossover' },
      { name: 'Creta', category: 'SUV / Crossover' },
      { name: 'Staria / H1', category: 'Microbus / MPV' },
      { name: 'Other Hyundai Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Kia',
    popular: true,
    models: [
      { name: 'Cerato / Forte', category: 'Sedan / Hatchback' },
      { name: 'Rio', category: 'Sedan / Hatchback' },
      { name: 'Sportage', category: 'SUV / Crossover' },
      { name: 'Seltos', category: 'SUV / Crossover' },
      { name: 'Sorento', category: 'SUV / Crossover' },
      { name: 'Carnival', category: 'Microbus / MPV' },
      { name: 'Other Kia Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Mazda',
    popular: false,
    models: [
      { name: 'Mazda 2', category: 'Sedan / Hatchback' },
      { name: 'Mazda 3', category: 'Sedan / Hatchback' },
      { name: 'Mazda 6', category: 'Sedan / Hatchback' },
      { name: 'CX-3', category: 'SUV / Crossover' },
      { name: 'CX-5', category: 'SUV / Crossover' },
      { name: 'CX-9', category: 'SUV / Crossover' },
      { name: 'Other Mazda Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'BMW',
    popular: false,
    models: [
      { name: '3 Series (318i / 320i / 330e)', category: 'Luxury / Premium' },
      { name: '5 Series (520i / 530e)', category: 'Luxury / Premium' },
      { name: '7 Series', category: 'Luxury / Premium' },
      { name: 'X1', category: 'Luxury / Premium' },
      { name: 'X3', category: 'Luxury / Premium' },
      { name: 'X5', category: 'Luxury / Premium' },
      { name: 'Other BMW Model', category: 'Luxury / Premium' }
    ]
  },
  {
    brand: 'Mercedes-Benz',
    popular: false,
    models: [
      { name: 'C-Class (C180 / C200 / C300)', category: 'Luxury / Premium' },
      { name: 'E-Class (E200 / E220 / E300)', category: 'Luxury / Premium' },
      { name: 'S-Class', category: 'Luxury / Premium' },
      { name: 'GLA / GLB', category: 'Luxury / Premium' },
      { name: 'GLC / GLE', category: 'Luxury / Premium' },
      { name: 'Other Mercedes Model', category: 'Luxury / Premium' }
    ]
  },
  {
    brand: 'Audi',
    popular: false,
    models: [
      { name: 'A4', category: 'Luxury / Premium' },
      { name: 'A6', category: 'Luxury / Premium' },
      { name: 'Q3', category: 'Luxury / Premium' },
      { name: 'Q5', category: 'Luxury / Premium' },
      { name: 'Q7', category: 'Luxury / Premium' },
      { name: 'Other Audi Model', category: 'Luxury / Premium' }
    ]
  },
  {
    brand: 'MG (Morris Garages)',
    popular: false,
    models: [
      { name: 'MG ZS / ZS EV', category: 'SUV / Crossover' },
      { name: 'MG HS', category: 'SUV / Crossover' },
      { name: 'MG GT', category: 'Sedan / Hatchback' },
      { name: 'MG 4 EV', category: 'Sedan / Hatchback' },
      { name: 'Other MG Model', category: 'SUV / Crossover' }
    ]
  },
  {
    brand: 'Haval',
    popular: false,
    models: [
      { name: 'H6 / H6 HEV', category: 'SUV / Crossover' },
      { name: 'Jolion / Jolion HEV', category: 'SUV / Crossover' },
      { name: 'Other Haval Model', category: 'SUV / Crossover' }
    ]
  },
  {
    brand: 'Ford',
    popular: false,
    models: [
      { name: 'Everest', category: 'SUV / Crossover' },
      { name: 'Ranger', category: 'SUV / Crossover' },
      { name: 'EcoSport', category: 'SUV / Crossover' },
      { name: 'Other Ford Model', category: 'SUV / Crossover' }
    ]
  },
  {
    brand: 'Proton',
    popular: false,
    models: [
      { name: 'Saga', category: 'Sedan / Hatchback' },
      { name: 'X70', category: 'SUV / Crossover' },
      { name: 'Other Proton Model', category: 'Sedan / Hatchback' }
    ]
  },
  {
    brand: 'Other Brand',
    popular: false,
    models: [
      { name: 'Sedan / Hatchback (Unlisted)', category: 'Sedan / Hatchback' },
      { name: 'SUV / Crossover (Unlisted)', category: 'SUV / Crossover' },
      { name: 'Microbus / Van (Unlisted)', category: 'Microbus / MPV' },
      { name: 'Pickup / Truck (Unlisted)', category: 'SUV / Crossover' }
    ]
  }
];

export const DEFAULT_SERVICE_CATALOGUE = [
  {
    id: 'car_wash',
    name: 'Car Wash & Cleaning',
    icon: 'fa-shower',
    description: 'High-pressure foam wash, underbody cleaning, interior dusting, and tire conditioning.',
    services: [
      {
        id: 'wash_express',
        name: 'Standard Exterior Foam Wash',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 500, max: 700, display: '৳500 - ৳700' },
          'SUV / Crossover': { min: 750, max: 950, display: '৳750 - ৳950' },
          'Microbus / MPV': { min: 850, max: 1100, display: '৳850 - ৳1,100' },
          'Luxury / Premium': { min: 900, max: 1200, display: '৳900 - ৳1,200' }
        },
        partsIncluded: true,
        partsNote: 'Includes high-grade pH-neutral automotive foam shampoo and tire shine.',
        inclusions: [
          'High-pressure pre-rinse & mud removal',
          'Touchless snow foam contact wash',
          'Rims & wheel arches pressure wash',
          'Microfiber hand dry',
          'Tire dressing and gloss polish'
        ],
        exclusions: ['Interior wet vacuuming', 'Engine bay degreasing', 'Paint scratch removal'],
        commonProblems: [
          'Heavy road dirt, grime, and mud build-up',
          'Brake dust accumulation on wheels',
          'Water spotting after rain',
          'Exterior glass haze and bugs'
        ],
        source: {
          name: 'Naspro Auto Detailing / Auto Mania Uttara',
          url: 'https://nasproauto.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'wash_premium_foam_underbody',
        name: 'Premium Foam Wash + Underbody Wash',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1000, max: 1300, display: '৳1,000 - ৳1,300' },
          'SUV / Crossover': { min: 1400, max: 1800, display: '৳1,400 - ৳1,800' },
          'Microbus / MPV': { min: 1600, max: 2000, display: '৳1,600 - ৳2,000' },
          'Luxury / Premium': { min: 1800, max: 2500, display: '৳1,800 - ৳2,500' }
        },
        partsIncluded: true,
        partsNote: 'Includes pH-neutral shampoo, chassis cleaner and tire dressing.',
        inclusions: [
          'Hydraulic ramp lift underbody wash',
          'High-pressure chassis degreasing',
          'Dual snow-foam exterior wash',
          'Floor mat wash and dry',
          'Interior cabin blower dusting',
          'Premium tire gel coating'
        ],
        exclusions: ['Seat shampooing', 'Machine waxing'],
        commonProblems: [
          'Undercarriage mud accumulation after highway/rain driving',
          'Salt or gravel build-up on suspension components',
          'Dirty wheel arches and brake caliper grime'
        ],
        source: {
          name: 'Auto Mania Bangladesh (Uttara, Dhaka)',
          url: 'https://automania.com.bd',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'detailing_cleaning',
    name: 'Interior Cleaning & Polishing Detailing',
    icon: 'fa-wand-magic-sparkles',
    description: 'Deep interior extraction, leather conditioning, ceramic spray sealant, and machine compounding.',
    services: [
      {
        id: 'interior_deep_clean',
        name: 'Deep Interior Steam Cleaning & Extraction',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 3500, max: 5500, display: '৳3,500 - ৳5,500' },
          'SUV / Crossover': { min: 5000, max: 7500, display: '৳5,000 - ৳7,500' },
          'Microbus / MPV': { min: 6500, max: 9500, display: '৳6,500 - ৳9,500' },
          'Luxury / Premium': { min: 7500, max: 12500, display: '৳7,500 - ৳12,500' }
        },
        partsIncluded: true,
        partsNote: 'Includes antibacterial sanitizing solution, leather balm, and fabric stain extractors.',
        inclusions: [
          'Wet extraction upholstery & seat shampooing',
          'Roof ceiling steam wipe-down',
          'Floor carpet shampoo & deep extraction',
          'Dashboard, console & door panel UV rejuvenation',
          'Trunk deep vacuum and sanitization',
          'AC vent antibacterial odor neutralization'
        ],
        exclusions: ['Seat cover disassembly / replacement', 'Deep cigarette burn repair'],
        commonProblems: [
          'Stubborn food, beverage or milk stains on seats',
          'Musty cabin odors or pet hair',
          'Sticky dashboard due to heat / sun exposure',
          'Deep dirt embedded in floor carpeting'
        ],
        source: {
          name: 'Naspro Auto Detailing / GariBuzz Dhaka',
          url: 'https://garibuzz.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'exterior_machine_polish',
        name: 'Single-Stage Machine Paint Polish & Wax',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 4000, max: 6500, display: '৳4,000 - ৳6,500' },
          'SUV / Crossover': { min: 5500, max: 8500, display: '৳5,500 - ৳8,500' },
          'Microbus / MPV': { min: 7000, max: 10500, display: '৳7,000 - ৳10,500' },
          'Luxury / Premium': { min: 8000, max: 14000, display: '৳8,000 - ৳14,000' }
        },
        partsIncluded: true,
        partsNote: 'Includes cutting compound, finishing polish, and Carnauba / synthetic wax paste.',
        inclusions: [
          'Decontamination clay bar treatment',
          'DA machine swirl and light scratch removal (40-60%)',
          'High-gloss Carnauba wax protective coating',
          'Headlight & taillight clarity restoration',
          'Chrome trim polishing'
        ],
        exclusions: ['Deep scratch repair through clearcoat', 'Full ceramic glass coating'],
        commonProblems: [
          'Dull, faded or oxidized clear coat',
          'Swirl marks visible in direct sunlight',
          'Minor surface branch scratches',
          'Water etchings on bonnet and roof'
        ],
        source: {
          name: 'Auto Mania Detailing Studio Dhaka',
          url: 'https://automania.com.bd',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'oil_filter',
    name: 'Engine Oil & Filter Change',
    icon: 'fa-oil-can',
    description: 'Fresh engine oil replacement, OEM oil filter, engine flush, and multi-point under-hood inspection.',
    services: [
      {
        id: 'oil_labor_only',
        name: 'Oil & Filter Replacement (Labour Only - Owner Supplies Oil)',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 300, max: 500, display: '৳300 - ৳500' },
          'SUV / Crossover': { min: 400, max: 600, display: '৳400 - ৳600' },
          'Microbus / MPV': { min: 500, max: 700, display: '৳500 - ৳700' },
          'Luxury / Premium': { min: 600, max: 1000, display: '৳600 - ৳1,000' }
        },
        partsIncluded: false,
        partsNote: 'Labor only. Customer brings own engine oil (3.5L-5L) and OEM spin-on/cartridge filter.',
        inclusions: [
          'Hot sump engine oil drainage',
          'Old filter removal and new filter installation',
          'Crush washer replacement',
          'Dipstick oil level verification',
          'Engine oil leak check around drain plug'
        ],
        exclusions: ['Engine oil supply', 'Oil filter supply', 'Engine flush chemical'],
        commonProblems: [
          'Maintenance interval reached (5,000 km / 6 months)',
          'Dark, sludgy oil visible on dipstick',
          'Engine running louder or slightly rough'
        ],
        source: {
          name: 'Auto Mechanic BD / Biswas Automobiles',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'oil_package_semi_synthetic',
        name: 'Semi-Synthetic Oil Package (Includes 4L Oil + OEM Filter)',
        pricingType: 'starting',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 3200, max: 4000, display: '৳3,200 - ৳4,000' },
          'SUV / Crossover': { min: 4200, max: 5400, display: '৳4,200 - ৳5,400' },
          'Microbus / MPV': { min: 4800, max: 6000, display: '৳4,800 - ৳6,000' },
          'Luxury / Premium': { min: 5500, max: 7500, display: '৳5,500 - ৳7,500' }
        },
        partsIncluded: true,
        partsNote: 'Includes 4 Liters 10W-40 / 5W-30 Semi-Synthetic Oil + OEM Oil Filter + Labor.',
        inclusions: [
          '4 Litres brand new branded semi-synthetic oil (Motul / Mobil / Totachi)',
          'OEM genuine spec oil filter',
          'Complete oil change labor and disposal of old oil',
          'Air filter and cabin AC filter blowout cleaning',
          'Coolant and washer fluid top-up check'
        ],
        exclusions: ['Additional oil volume above 4L (billed per liter ~৳700/L)', 'Engine internal sludge chemical flush'],
        commonProblems: [
          'Periodic oil change overdue',
          'Low engine oil warning on dashboard',
          'Sluggish acceleration due to degraded oil viscosity'
        ],
        source: {
          name: 'Biswas Automobiles / GariBuzz Dhaka',
          url: 'https://biswasautomobilesbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'oil_package_full_synthetic',
        name: 'Fully Synthetic 10,000km Package (Includes 4L Oil + Filter)',
        pricingType: 'starting',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 4800, max: 6200, display: '৳4,800 - ৳6,200' },
          'SUV / Crossover': { min: 6200, max: 8200, display: '৳6,200 - ৳8,200' },
          'Microbus / MPV': { min: 6800, max: 9000, display: '৳6,800 - ৳9,000' },
          'Luxury / Premium': { min: 8500, max: 12500, display: '৳8,500 - ৳12,500' }
        },
        partsIncluded: true,
        partsNote: 'Includes 4 Liters 0W-20 / 5W-30 Full Synthetic Oil + Japanese OEM Filter + Labor.',
        inclusions: [
          '4 Litres genuine 100% full synthetic oil (Mobil 1 / Liqui Moly / Motul / Toyota OEM)',
          'Genuine OEM oil filter',
          'Full labor, old fluid recycling',
          '15-point under-hood inspection (coolant, brake fluid, belts, battery)'
        ],
        exclusions: ['Additional oil volume beyond 4L (billed per liter ~৳1,200/L)', 'New air filter element'],
        commonProblems: [
          'High performance or modern VVT-i / Earth Dreams engine requiring low-viscosity 0W-20',
          'Extended 10,000 km oil service cycle requested'
        ],
        source: {
          name: 'Biswas Automobiles / Auto Mania',
          url: 'https://biswasautomobilesbd.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'brake_system',
    name: 'Brake Inspection, Servicing & Repair',
    icon: 'fa-circle-stop',
    description: 'Brake pad thickness inspection, disc rotor skimming, caliper pin greasing, and brake fluid bleeding.',
    services: [
      {
        id: 'brake_service_all_wheels',
        name: 'Full 4-Wheel Brake Servicing & Caliper Maintenance',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1000, max: 1500, display: '৳1,000 - ৳1,500' },
          'SUV / Crossover': { min: 1400, max: 2000, display: '৳1,400 - ৳2,000' },
          'Microbus / MPV': { min: 1500, max: 2200, display: '৳1,500 - ৳2,200' },
          'Luxury / Premium': { min: 2000, max: 3500, display: '৳2,000 - ৳3,500' }
        },
        partsIncluded: false,
        partsNote: 'Labor only. Includes brake cleaning spray and high-temp silicone caliper grease.',
        inclusions: [
          '4 wheels dismounting and pad thickness measurement',
          'Brake caliper slide pin cleanup & high-temp lubrication',
          'Brake dust cleanup with non-chlorinated spray',
          'Handbrake cable adjustment & drum shoe cleaning',
          'Brake fluid moisture percentage check'
        ],
        exclusions: ['New replacement brake pads / shoes', 'New rotor discs', 'Brake master cylinder rebuild'],
        commonProblems: [
          'Squealing or high-pitched squeak when braking',
          'Soft or spongy brake pedal feel',
          'Brake dust buildup causing grinding friction',
          'Handbrake not holding firmly on incline'
        ],
        source: {
          name: 'Auto Mechanic BD / Jannat Automobiles',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'brake_pad_replacement_labor',
        name: 'Front / Rear Brake Pad Replacement (Labour)',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 400, max: 600, display: '৳400 - ৳600' },
          'SUV / Crossover': { min: 600, max: 800, display: '৳600 - ৳800' },
          'Microbus / MPV': { min: 600, max: 900, display: '৳600 - ৳900' },
          'Luxury / Premium': { min: 1000, max: 1800, display: '৳1,000 - ৳1,800' }
        },
        partsIncluded: false,
        partsNote: 'Labor only per axle. Replacement brake pads available upon quotation (approx ৳2,500 - ৳6,500).',
        inclusions: [
          'Old pad removal and piston retraction',
          'Anti-rattle clip inspection and installation',
          'New pad fitment & bed-in road check',
          'Brake fluid reservoir level check'
        ],
        exclusions: ['Cost of new brake pads', 'Rotor resurfacing'],
        commonProblems: [
          'Metal-on-metal grinding sound when stopping',
          'Brake wear indicator light on dashboard',
          'Vehicle takes longer distance to stop'
        ],
        source: {
          name: 'Auto Mechanic BD',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'brake_rotor_machining',
        name: 'Disc Rotor Lathe / Skimming (Per Pair)',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 800, max: 1200, display: '৳800 - ৳1,200' },
          'SUV / Crossover': { min: 1000, max: 1600, display: '৳1,000 - ৳1,600' },
          'Microbus / MPV': { min: 1200, max: 1800, display: '৳1,200 - ৳1,800' },
          'Luxury / Premium': { min: 1800, max: 2800, display: '৳1,800 - ৳2,800' }
        },
        partsIncluded: true,
        partsNote: 'Includes precision machine lathe rotor resurfacing for 2 front or rear disc rotors.',
        inclusions: [
          'Rotor thickness micrometer inspection',
          'Computerized precision skimming to remove grooves and pulsation',
          'Reinstallation and torque spec tightening'
        ],
        exclusions: ['Replacement of rotors if worn past minimum discard thickness'],
        commonProblems: [
          'Steering wheel vibrates or pulses under braking at 60-80 km/h',
          'Deep ridges or grooving scored into disc face',
          'Uneven brake pad wear pattern'
        ],
        source: {
          name: 'Jannat Automobiles / Auto Mechanic BD',
          url: 'https://jannatautomobiles.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'ac_service',
    name: 'Air Conditioning (AC) Servicing & Gas Refill',
    icon: 'fa-snowflake',
    description: 'Refrigerant R134a refill, cooling coil cleaning, leak diagnosis, condenser wash, and compressor inspection.',
    services: [
      {
        id: 'ac_checkup_gas_refill',
        name: 'AC Performance Check & R134a Gas Top-up',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1500, max: 2500, display: '৳1,500 - ৳2,500' },
          'SUV / Crossover': { min: 2200, max: 3200, display: '৳2,200 - ৳3,200' },
          'Microbus / MPV': { min: 2800, max: 4000, display: '৳2,800 - ৳4,000 (Dual AC)' },
          'Luxury / Premium': { min: 3000, max: 4500, display: '৳3,000 - ৳4,500' }
        },
        partsIncluded: true,
        partsNote: 'Includes genuine R134a refrigerant gas and compressor PAG lubricant oil.',
        inclusions: [
          'High/Low pressure manifold gauge diagnosis',
          'AC cooling temperature vent thermometer testing',
          'R134a gas recharge up to factory specifications',
          'Condenser exterior pressure wash',
          'Compressor clutch engagement test'
        ],
        exclusions: ['Cooling coil (evaporator) replacement', 'Compressor overhaul'],
        commonProblems: [
          'AC blowing warm or ambient air only',
          'AC only cools when driving on highway, warm at idle',
          'AC takes 15+ minutes to cool down the cabin in Dhaka heat',
          'Hissing noise from dashboard vents when AC is switched on'
        ],
        source: {
          name: 'Jannat Automobiles / Auto Mechanic BD',
          url: 'https://jannatautomobiles.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'ac_master_servicing',
        name: 'AC Master Servicing (Cooling Chamber & Blower Clean)',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 3000, max: 4800, display: '৳3,000 - ৳4,800' },
          'SUV / Crossover': { min: 4200, max: 6500, display: '৳4,200 - ৳6,500' },
          'Microbus / MPV': { min: 5000, max: 7800, display: '৳5,000 - ৳7,800' },
          'Luxury / Premium': { min: 6500, max: 11000, display: '৳6,500 - ৳11,000' }
        },
        partsIncluded: false,
        partsNote: 'Labor & chemical wash included. If evaporator coil is corroded/leaking, replacement quoted separately.',
        inclusions: [
          'Cabin blower motor dismantling and chemical descaling',
          'Evaporator cooling coil chemical wash',
          'AC cabin filter inspection and replacement/cleaning',
          'Vacuum pressure leak testing before system recharge',
          'Antibacterial anti-odor vent treatment'
        ],
        exclusions: ['New cooling chamber coil unit (if punctured)', 'Expansion valve replacement'],
        commonProblems: [
          'Foul, mildew or mold odor when AC fan turns on',
          'Weak airflow even at maximum fan speed',
          'Water leaking inside passenger footwell'
        ],
        source: {
          name: 'Jannat Automobiles / Biswas Automobiles',
          url: 'https://jannatautomobiles.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'engine_diagnostics',
    name: 'Engine Diagnostics & Computer Scanning',
    icon: 'fa-microchip',
    description: 'OBD-II live computerized scanning, sensor troubleshooting, throttle body calibration, and check-engine resolution.',
    services: [
      {
        id: 'diagnostics_obd_scan',
        name: 'Computerized OBD-II Diagnostic Scan & Health Report',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1000, max: 1500, display: '৳1,000 - ৳1,500' },
          'SUV / Crossover': { min: 1200, max: 1800, display: '৳1,200 - ৳1,800' },
          'Microbus / MPV': { min: 1200, max: 1800, display: '৳1,200 - ৳1,800' },
          'Luxury / Premium': { min: 2500, max: 4000, display: '৳2,500 - ৳4,000' }
        },
        partsIncluded: true,
        partsNote: 'Includes full digital error code read, live data stream monitoring, and clear report.',
        inclusions: [
          'Full ECU / TCM / ABS / SRS system fault code scanning',
          'Live data stream analysis (fuel trims, O2 sensors, RPM, temperatures)',
          'Clear transient fault codes after diagnosis',
          'Technician explanatory diagnostic consultation'
        ],
        exclusions: ['Physical replacement parts (O2 sensor, MAF sensor, coils, etc.)'],
        commonProblems: [
          'Check Engine Light (CEL) illuminated on dashboard',
          'Engine hesitates, misfires or stumbles upon acceleration',
          'Unusual drop in fuel mileage / high petrol consumption',
          'Vehicle fails to start or cranks excessively'
        ],
        source: {
          name: 'Biswas Automobiles / Auto Mechanic BD',
          url: 'https://biswasautomobilesbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'throttle_body_service',
        name: 'Electronic Throttle Body Clean & Idle Calibration',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 800, max: 1200, display: '৳800 - ৳1,200' },
          'SUV / Crossover': { min: 1000, max: 1500, display: '৳1,000 - ৳1,500' },
          'Microbus / MPV': { min: 1000, max: 1500, display: '৳1,000 - ৳1,500' },
          'Luxury / Premium': { min: 1800, max: 2800, display: '৳1,800 - ৳2,800' }
        },
        partsIncluded: true,
        partsNote: 'Includes specialized aerosol throttle/carb cleaner spray and computerized idle relearn.',
        inclusions: [
          'Throttle body removal and carbon deposit wash',
          'Butterfly valve cleaning without stripping Teflon lining',
          'Intake manifold port wipe down',
          'Computerized idle speed calibration / ECU relearn'
        ],
        exclusions: ['New throttle position sensor or electronic motor replacement'],
        commonProblems: [
          'Engine RPM fluctuates (surging) at idle',
          'Engine stalls when coming to a halt at traffic lights',
          'Sluggish throttle response when stepping on accelerator'
        ],
        source: {
          name: 'Auto Mechanic BD',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'battery_electrical',
    name: 'Battery & Electrical Inspection',
    icon: 'fa-car-battery',
    description: 'Digital battery load testing, alternator charging voltage analysis, starter motor test, and parasitic drain check.',
    services: [
      {
        id: 'battery_health_test',
        name: 'Battery Health, Alternator & Starter Load Test',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 300, max: 500, display: '৳300 - ৳500 (Free with Service)' },
          'SUV / Crossover': { min: 300, max: 500, display: '৳300 - ৳500 (Free with Service)' },
          'Microbus / MPV': { min: 300, max: 500, display: '৳300 - ৳500 (Free with Service)' },
          'Luxury / Premium': { min: 500, max: 800, display: '৳500 - ৳800' }
        },
        partsIncluded: true,
        partsNote: 'Includes digital impedance load report and terminal anti-corrosion spray.',
        inclusions: [
          'Cold Cranking Amps (CCA) conductance test',
          'Alternator charging voltage under load (13.8V - 14.4V check)',
          'Battery terminal corrosion cleanup and grease application',
          'Starter motor current draw inspection'
        ],
        exclusions: ['Cost of new replacement battery'],
        commonProblems: [
          'Car slow to crank in the morning or clicks repeatedly',
          'Battery warning light glowing on instrument cluster',
          'Headlights dim when air conditioner turns on',
          'Corrosion and white powder coating battery terminals'
        ],
        source: {
          name: 'Rahimafrooz / Biswas Automobiles',
          url: 'https://rahimafrooz.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'battery_replacement_labor',
        name: 'New Battery Fitment & Terminal Setup (Labour)',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 300, max: 500, display: '৳300 - ৳500' },
          'SUV / Crossover': { min: 400, max: 600, display: '৳400 - ৳600' },
          'Microbus / MPV': { min: 400, max: 600, display: '৳400 - ৳600' },
          'Luxury / Premium': { min: 800, max: 1500, display: '৳800 - ৳1,500' }
        },
        partsIncluded: false,
        partsNote: 'Labor only. Genuine Lucas / Rahimafrooz / Hamko / Platinum batteries available with old-battery buyback rebate (৳6,000 - ৳14,000).',
        inclusions: [
          'OBD-II memory saver connection during swap',
          'Old battery removal and safe bracket adjustment',
          'Terminal wire wire-brushing and dielectric greasing',
          'Post-installation alternator voltage verification'
        ],
        exclusions: ['Cost of brand new battery unit'],
        commonProblems: [
          'Dead battery needing roadside replacement',
          'Battery older than 2.5 - 3 years struggling to hold charge'
        ],
        source: {
          name: 'Rahimafrooz Bangladesh',
          url: 'https://rahimafrooz.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'tyre_wheel',
    name: 'Tyre Service & Wheel Alignment',
    icon: 'fa-compact-disc',
    description: 'Computerized 3D laser wheel alignment, dynamic wheel balancing, tyre rotation, and tread depth inspection.',
    services: [
      {
        id: 'alignment_3d_camber',
        name: 'Computerized 3D Wheel Alignment & Camber Check',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1000, max: 1500, display: '৳1,000 - ৳1,500' },
          'SUV / Crossover': { min: 1500, max: 2200, display: '৳1,500 - ৳2,200' },
          'Microbus / MPV': { min: 1500, max: 2400, display: '৳1,500 - ৳2,400' },
          'Luxury / Premium': { min: 2500, max: 3500, display: '৳2,500 - ৳3,500' }
        },
        partsIncluded: true,
        partsNote: 'Includes full computerized 4-wheel laser alignment measurement and tie-rod adjustment.',
        inclusions: [
          '3D camera sensor alignment reading (Toe, Camber, Caster)',
          'Front and rear toe adjustment to OEM angles',
          'Steering wheel centering check',
          'Before-and-after digital printout sheet'
        ],
        exclusions: ['Replacement of seized tie rods or camber bolts'],
        commonProblems: [
          'Vehicle pulls noticeably to the left or right on a flat road',
          'Uneven tire tread wear (inner or outer edge balding)',
          'Steering wheel is crooked when driving straight'
        ],
        source: {
          name: 'Rahimafrooz Tyre Centre / Auto Mania',
          url: 'https://rahimafrooz.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'wheel_balancing_rotation',
        name: '4-Wheel Dynamic Balancing & Tire Rotation',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 800, max: 1200, display: '৳800 - ৳1,200' },
          'SUV / Crossover': { min: 1200, max: 1600, display: '৳1,200 - ৳1,600' },
          'Microbus / MPV': { min: 1200, max: 1600, display: '৳1,200 - ৳1,600' },
          'Luxury / Premium': { min: 1600, max: 2400, display: '৳1,600 - ৳2,400' }
        },
        partsIncluded: true,
        partsNote: 'Includes adhesive zinc wheel balancing counterweights.',
        inclusions: [
          'Dismounting all 4 wheels and computerized spin balancer check',
          'Precision counterweights installation to eliminate rim wobble',
          'Front-to-rear diagonal tyre rotation',
          'Tire pressure calibration to recommended PSI'
        ],
        exclusions: ['Tyre puncture repairs (approx ৳150/plug)'],
        commonProblems: [
          'Steering wheel shakes or shudders between 70 km/h - 100 km/h',
          'Vibration felt through vehicle floorboard at higher speeds',
          'Tires haven\'t been rotated for over 10,000 km'
        ],
        source: {
          name: 'Rahimafrooz Tyre Care / Biswas Automobiles',
          url: 'https://rahimafrooz.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'suspension_steering',
    name: 'Suspension, Shocks & Steering Inspection',
    icon: 'fa-arrows-up-down',
    description: 'Hydraulic ramp inspection of shock absorbers, bushings, tie rods, ball joints, steering rack, and link rods.',
    services: [
      {
        id: 'suspension_full_inspection',
        name: 'Comprehensive Undercarriage & Suspension Inspection',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 500, max: 800, display: '৳500 - ৳800' },
          'SUV / Crossover': { min: 700, max: 1000, display: '৳700 - ৳1,000' },
          'Microbus / MPV': { min: 800, max: 1200, display: '৳800 - ৳1,200' },
          'Luxury / Premium': { min: 1200, max: 2000, display: '৳1,200 - ৳2,000' }
        },
        partsIncluded: false,
        partsNote: 'Diagnostic labor. Inspection fee waived if customer approves recommended repairs.',
        inclusions: [
          'Hydraulic lift inspection of front and rear shock absorber bounce/leaks',
          'Pry bar testing of lower arm bushings and ball joints',
          'Steering rack play, tie-rod end and drag link check',
          'Sway bar link and stabilizer bush condition check',
          'Detailed quotation of necessary replacement parts'
        ],
        exclusions: ['Replacement parts (shocks, bushes, arms, tie rods)'],
        commonProblems: [
          'Clunking, knocking or rattling noise over speed bumps or potholes',
          'Vehicle bounces excessively after dips in the road',
          'Excessive body roll when cornering',
          'Steering feels loose, wandering or sloppy'
        ],
        source: {
          name: 'Auto Mechanic BD / Jannat Automobiles',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'shock_absorber_replacement_labor',
        name: 'Shock Absorber Replacement (Labour - Per Pair)',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1200, max: 1800, display: '৳1,200 - ৳1,800' },
          'SUV / Crossover': { min: 1600, max: 2400, display: '৳1,600 - ৳2,400' },
          'Microbus / MPV': { min: 1600, max: 2500, display: '৳1,600 - ৳2,500' },
          'Luxury / Premium': { min: 2500, max: 4500, display: '৳2,500 - ৳4,500' }
        },
        partsIncluded: false,
        partsNote: 'Labor only for 1 pair. Shocks (KYB / Tokico / OEM) quoted based on model (approx ৳7,000 - ৳25,000/pair).',
        inclusions: [
          'Strut assembly removal using spring compressor tool',
          'Shock mount, dust boot and bump stop inspection',
          'New shock absorber fitment and torque check',
          'Post-installation road test'
        ],
        exclusions: ['Cost of new shock absorbers or springs'],
        commonProblems: [
          'Oil visibly leaking down side of shock absorber strut',
          'Harsh ride quality and bottoming out over potholes',
          'Tires cupping due to uncontrolled wheel bounce'
        ],
        source: {
          name: 'Auto Mechanic BD',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'general_servicing',
    name: 'General & Periodic Servicing',
    icon: 'fa-wrench',
    description: 'Comprehensive 40-point periodic maintenance, fluid flushes, spark plug inspection, and engine tune-up.',
    services: [
      {
        id: 'periodic_tuneup_package',
        name: 'Comprehensive 40-Point Periodic Tune-Up (Labour)',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 2000, max: 3500, display: '৳2,000 - ৳3,500' },
          'SUV / Crossover': { min: 2800, max: 4500, display: '৳2,800 - ৳4,500' },
          'Microbus / MPV': { min: 3200, max: 5000, display: '৳3,200 - ৳5,000' },
          'Luxury / Premium': { min: 5000, max: 8500, display: '৳5,000 - ৳8,500' }
        },
        partsIncluded: false,
        partsNote: 'Labor package. Consumables (spark plugs, filters, fluids) billed separately as needed.',
        inclusions: [
          'Spark plug inspection and gap cleaning',
          'Air filter and cabin filter chemical air blowout',
          'Full brake system inspection and adjustment',
          'Coolant level and freeze/boil protection testing',
          'Battery CCA test and charging voltage verify',
          'Transmission fluid and brake fluid check',
          'Undercarriage bolt torque check',
          'OBD-II diagnostic scan check'
        ],
        exclusions: ['New spark plugs (Iridium/Platinum)', 'Transmission fluid flush', 'Belts replacement'],
        commonProblems: [
          'Vehicle due for major annual service (every 10,000 - 20,000 km)',
          'Sluggish performance and increased petrol consumption',
          'Preparing for long highway drive (e.g., Dhaka - Chittagong / Sylhet)'
        ],
        source: {
          name: 'Biswas Automobiles / Auto Mechanic BD',
          url: 'https://biswasautomobilesbd.com',
          researchDate: 'October 2026'
        }
      },
      {
        id: 'coolant_flush_replacement',
        name: 'Radiator Coolant Flush & Antifreeze Refill',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1200, max: 2000, display: '৳1,200 - ৳2,000' },
          'SUV / Crossover': { min: 1800, max: 2600, display: '৳1,800 - ৳2,600' },
          'Microbus / MPV': { min: 2000, max: 3000, display: '৳2,000 - ৳3,000' },
          'Luxury / Premium': { min: 2500, max: 4000, display: '৳2,500 - ৳4,000' }
        },
        partsIncluded: true,
        partsNote: 'Includes 3L-4L pre-mixed long life ethylene glycol coolant and full system flush.',
        inclusions: [
          'Drain existing degraded radiator coolant and reservoir tank',
          'Distilled water flush to purge scale and rust',
          'Refill with branded Long Life Coolant (LLC)',
          'Air bleed cooling system to prevent trapped air pockets / overheating',
          'Radiator pressure cap test'
        ],
        exclusions: ['Radiator leak soldering or core replacement'],
        commonProblems: [
          'Engine temperature gauge climbs in Dhaka traffic jams',
          'Rusty brown water inside coolant expansion reservoir',
          'Sweet coolant smell from under the bonnet'
        ],
        source: {
          name: 'Auto Mechanic BD',
          url: 'https://automechanicbd.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'custom_inspection',
    name: 'Specialist Inspection & Custom Work',
    icon: 'fa-clipboard-question',
    description: 'Specific noise investigation, transmission behavior diagnosis, pre-purchase evaluation, or custom mechanical issues.',
    services: [
      {
        id: 'specialist_investigation',
        name: 'Workshop Mechanical Investigation & Quote',
        pricingType: 'inspection_required',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 500, max: 1000, display: 'Price upon inspection' },
          'SUV / Crossover': { min: 500, max: 1000, display: 'Price upon inspection' },
          'Microbus / MPV': { min: 500, max: 1000, display: 'Price upon inspection' },
          'Luxury / Premium': { min: 1000, max: 2000, display: 'Price upon inspection' }
        },
        partsIncluded: false,
        partsNote: 'Initial physical inspection. Final repair quotation provided after technician teardown / inspection.',
        inclusions: [
          'Physical road test with senior technician',
          'Chassis lift inspection for unusual vibrations or noises',
          'Transmission shifting analysis (CVT / Automatic jerk check)',
          'Itemized written repair estimate before any work begins'
        ],
        exclusions: ['Major transmission rebuild / engine overhaul teardown'],
        commonProblems: [
          'Unexplained metallic grinding or knocking noise',
          'Transmission slipping or jerking between gears',
          'Heavy white, blue or black smoke from exhaust',
          'Pre-purchase inspection before buying a second-hand car'
        ],
        source: {
          name: 'CarCareX Central Workshop',
          url: 'https://carcarex.com',
          researchDate: 'October 2026'
        }
      }
    ]
  },
  {
    id: 'hybrid_ev',
    name: 'Hybrid & Electric Specialists',
    icon: 'fa-bolt',
    description: 'Dealer-level hybrid diagnosis, genuine hybrid battery fitting, cell balancing, and brake booster servicing for Toyota, Honda, Lexus & Nissan hybrids.',
    services: [
      {
        id: 'hybrid_battery_service',
        name: 'Hybrid Battery Service & Cell Balancing',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 18000, max: 45000, display: '৳18,000 - ৳45,000' },
          'SUV / Crossover': { min: 25000, max: 60000, display: '৳25,000 - ৳60,000' },
          'Microbus / MPV': { min: 28000, max: 65000, display: '৳28,000 - ৳65,000' },
          'Luxury / Premium': { min: 35000, max: 85000, display: '৳35,000 - ৳85,000' }
        },
        partsIncluded: true,
        partsNote: 'Includes lab-tested cell balancing, busbar cleaning, cooling fan service, and 6-month written warranty.',
        inclusions: [
          'High-voltage battery pack health & capacity load test',
          'Individual module voltage & internal resistance balancing',
          'Copper busbar oxidation cleaning & terminal torque check',
          'Hybrid cooling fan & air duct cleaning',
          'Written warranty certificate upon handover'
        ],
        exclusions: ['Full brand-new OEM pack replacement unless quoted separately'],
        commonProblems: [
          'Check Hybrid System warning on dashboard',
          'Battery SOC dropping rapidly in Dhaka traffic',
          'Poor fuel economy on Toyota Aqua, Prius, Axio, or Honda Vezel'
        ],
        source: { name: 'Speed Auto Care BD', url: 'https://speedautocarebd.com/services', researchDate: 'November 2026' }
      },
      {
        id: 'hybrid_dealer_diagnosis',
        name: 'Dealer-Level Hybrid & EV Full Diagnosis',
        pricingType: 'fixed',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 1800, max: 2500, display: '৳1,800 - ৳2,500' },
          'SUV / Crossover': { min: 2200, max: 3000, display: '৳2,200 - ৳3,000' },
          'Microbus / MPV': { min: 2200, max: 3000, display: '৳2,200 - ৳3,000' },
          'Luxury / Premium': { min: 2800, max: 3800, display: '৳2,800 - ৳3,800' }
        },
        partsIncluded: false,
        partsNote: 'Manufacturer-grade diagnostic report & written estimate.',
        inclusions: [
          'Full ECU, Inverter, MG1/MG2 & HV Battery telemetry scan',
          'Printed / digital diagnostic report with written quote'
        ],
        exclusions: ['Physical parts replacement'],
        commonProblems: ['Multiple dashboard warning lights', 'Pre-purchase inspection for hybrid cars'],
        source: { name: 'Speed Auto Care BD', url: 'https://speedautocarebd.com/services', researchDate: 'November 2026' }
      },
      {
        id: 'hybrid_brake_booster',
        name: 'Hybrid Brake Booster & ABS Actuator Service',
        pricingType: 'range',
        pricingByVehicle: {
          'Sedan / Hatchback': { min: 14000, max: 28000, display: '৳14,000 - ৳28,000' },
          'SUV / Crossover': { min: 18000, max: 35000, display: '৳18,000 - ৳35,000' },
          'Microbus / MPV': { min: 20000, max: 38000, display: '৳20,000 - ৳38,000' },
          'Luxury / Premium': { min: 25000, max: 48000, display: '৳25,000 - ৳48,000' }
        },
        partsIncluded: true,
        partsNote: 'Includes DOT-4 hybrid-grade brake fluid flush & ABS linear valve calibration.',
        inclusions: [
          'Brake booster pump & accumulator pressure test',
          'Regenerative braking calibration via dealer scanner',
          'Full hydraulic bleeding & road test'
        ],
        exclusions: ['Brake rotors / calipers if worn separately'],
        commonProblems: ['ABS, VSC & Brake warning lights', 'Buzzing sound from brake booster pump'],
        source: { name: 'Speed Auto Care BD', url: 'https://speedautocarebd.com/services', researchDate: 'November 2026' }
      }
    ]
  }
];

export const DEFAULT_SERVICE_OFFERS = [
  {
    id: 'offer_hybrid_battery',
    badge: 'Popular Package',
    title: 'Hybrid Battery Care Package',
    titleBn: 'হাইব্রিড ব্যাটারি কেয়ার প্যাকেজ',
    subtitle: 'Toyota, Honda, Lexus & Nissan Hybrids • Includes 6-Month Written Warranty',
    subtitleBn: 'টয়োটা, হোন্ডা, লেক্সাস ও নিসান হাইব্রিড • ৬ মাসের লিখিত ওয়ারেন্টি সহ',
    serviceId: 'hybrid_battery_service',
    categoryId: 'hybrid_ev',
    highlight: 'Up to 15% Off Refurbishment & Cell Balancing'
  },
  {
    id: 'offer_hybrid_diag',
    badge: 'Same-Day Check',
    title: 'Dealer-Level Hybrid Diagnosis',
    titleBn: 'ডিলার-লেভেল হাইব্রিড ডায়াগনোসিস',
    subtitle: 'Full HV Battery, Inverter & ECU Health Scan + Written Quote',
    subtitleBn: 'সম্পূর্ণ হাইব্রিড ব্যাটারি, ইনভার্টার ও ইসিইউ চেক + লিখিত কোটেশন',
    serviceId: 'hybrid_dealer_diagnosis',
    categoryId: 'hybrid_ev',
    highlight: 'Written Report Before Any Work Starts'
  },
  {
    id: 'offer_brake_booster',
    badge: 'Safety Special',
    title: 'Hybrid Brake Booster & ABS Package',
    titleBn: 'হাইব্রিড ব্রেক বুস্টার ও এবিএস প্যাকেজ',
    subtitle: 'Booster Pump, Master Cylinder & Regenerative Brake Calibration',
    subtitleBn: 'বুস্টার পাম্প, মাস্টার সিলিন্ডার ও এবিএস ক্যালিব্রেশন',
    serviceId: 'hybrid_brake_booster',
    categoryId: 'hybrid_ev',
    highlight: 'Complete Fluid Flush Included'
  },
  {
    id: 'offer_seasonal_care',
    badge: 'Seasonal Offer',
    title: 'Premium Foam Wash & Underbody Care',
    titleBn: 'প্রিমিয়াম ফোম ওয়াশ ও আন্ডারবডি কেয়ার',
    subtitle: 'Hydraulic Lift Chassis Wash, Snow Foam & Cabin Blow-Dry',
    subtitleBn: 'হাইড্রোলিক লিফট চ্যাসিস ওয়াশ ও স্নো ফোম ক্লিনিং',
    serviceId: 'wash_premium_foam_underbody',
    categoryId: 'car_wash',
    highlight: 'Same-Day Express Turnaround'
  }
];
