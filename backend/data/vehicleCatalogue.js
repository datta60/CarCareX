// Speed Auto Care Bangladesh Vehicle Catalogue
// Comprehensive list of popular makes and models driven in Bangladesh

const VEHICLE_CATEGORIES = [
  'Sedan / Hatchback',
  'SUV / Crossover',
  'Microbus / MPV',
  'Luxury / Premium'
];

const VEHICLE_CATALOGUE = [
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

module.exports = {
  VEHICLE_CATEGORIES,
  VEHICLE_CATALOGUE
};
