// Sample stock shown when Firebase isn't configured yet, so the UI can be explored right away.
const day = 86400000;
const now = Date.now();

const base = {
  currency: 'PKR',
  country: 'Pakistan',
  condition: 'Used',
  negotiable: true,
  images: [],
};

export const demoCars = [
  {
    ...base, id: 'demo-1', make: 'Toyota', model: 'Land Cruiser', variant: 'ZX', year: 2022, price: 98000000,
    mileage: 18000, fuel: 'Diesel', transmission: 'Automatic', engineCC: 3300, bodyType: 'SUV', color: 'Pearl White',
    assembly: 'Imported', city: 'Lahore', registeredIn: 'Islamabad', status: 'available', featured: true,
    features: ['ABS', 'Airbags', 'Climate Control', 'Sunroof', 'Cruise Control', 'Push Start', '360 Camera', 'Leather Seats', 'Ventilated Seats'],
    description: 'LC300 ZX, first owner, complete service history at Toyota. Twin-turbo diesel, cool box, rear entertainment.',
    createdAt: now - 1 * day,
  },
  {
    ...base, id: 'demo-2', make: 'Honda', model: 'Civic', variant: 'RS Turbo', year: 2023, price: 9250000,
    mileage: 9500, fuel: 'Petrol', transmission: 'CVT', engineCC: 1500, bodyType: 'Sedan', color: 'Sky Blue',
    assembly: 'Local', city: 'Lahore', registeredIn: 'Lahore', status: 'available', featured: true,
    features: ['ABS', 'Airbags', 'Climate Control', 'Sunroof', 'Adaptive Cruise', 'Lane Assist', 'Rear Camera', 'CarPlay / Android Auto'],
    description: 'Bumper to bumper genuine. Honda Sensing, Bose audio, wireless CarPlay.',
    createdAt: now - 2 * day,
  },
  {
    ...base, id: 'demo-3', make: 'Toyota', model: 'Corolla', variant: 'Altis Grande 1.8', year: 2021, price: 6450000,
    mileage: 42000, fuel: 'Petrol', transmission: 'CVT', engineCC: 1800, bodyType: 'Sedan', color: 'Black',
    assembly: 'Local', city: 'Karachi', registeredIn: 'Karachi', status: 'reserved', featured: false,
    features: ['ABS', 'Airbags', 'Climate Control', 'Sunroof', 'Push Start', 'Rear Camera', 'Leather Seats'],
    description: 'Total genuine, token tax paid till date, family-used.',
    createdAt: now - 4 * day,
  },
  {
    ...base, id: 'demo-4', make: 'Haval', model: 'H6 HEV', variant: '', year: 2024, price: 10900000,
    mileage: 6000, fuel: 'Hybrid', transmission: 'DCT', engineCC: 1500, bodyType: 'SUV', color: 'Graphite',
    assembly: 'Local', city: 'Islamabad', registeredIn: 'Islamabad', status: 'available', featured: true,
    features: ['ABS', 'Airbags', 'Panoramic Roof', 'Adaptive Cruise', '360 Camera', 'Wireless Charging', 'Ventilated Seats'],
    description: 'Still under warranty. Driven gently, all documents clear.',
    createdAt: now - 5 * day,
  },
  {
    ...base, id: 'demo-5', make: 'Suzuki', model: 'Alto', variant: 'VXL AGS', year: 2023, price: 2850000,
    mileage: 15000, fuel: 'Petrol', transmission: 'Automatic', engineCC: 660, bodyType: 'Hatchback', color: 'Silver',
    assembly: 'Local', city: 'Lahore', registeredIn: 'Lahore', status: 'available', featured: false,
    features: ['Airbags', 'Air Conditioning', 'Power Windows', 'Power Steering', 'Immobilizer'],
    description: 'Economical city car, first owner, original book and keys.',
    createdAt: now - 7 * day,
  },
  {
    ...base, id: 'demo-6', make: 'KIA', model: 'Sportage', variant: 'AWD', year: 2022, price: 8200000,
    mileage: 31000, fuel: 'Petrol', transmission: 'Automatic', engineCC: 2000, bodyType: 'SUV', color: 'Red',
    assembly: 'Local', city: 'Multan', registeredIn: 'Multan', status: 'sold', featured: false,
    features: ['ABS', 'Airbags', 'Panoramic Roof', 'Cruise Control', 'Rear Camera', 'Keyless Entry'],
    description: 'Sold to a happy customer.',
    createdAt: now - 12 * day,
  },
  {
    ...base, id: 'demo-7', make: 'Toyota', model: 'Fortuner', variant: 'Legender', year: 2022, price: 15900000,
    mileage: 27000, fuel: 'Diesel', transmission: 'Automatic', engineCC: 2800, bodyType: 'SUV', color: 'White',
    assembly: 'Local', city: 'Peshawar', registeredIn: 'Islamabad', status: 'available', featured: false,
    features: ['ABS', 'Airbags', 'Climate Control', 'Cruise Control', 'Push Start', 'Rear Camera', 'Leather Seats', 'LED Headlights'],
    description: 'Legender 4x4, dual-tone roof, wireless charger.',
    createdAt: now - 14 * day,
  },
  {
    ...base, id: 'demo-8', make: 'Mercedes-Benz', model: 'C-Class', variant: 'C200 AMG Line', year: 2021, price: 125000,
    currency: 'AED', country: 'UAE', mileage: 38000, fuel: 'Petrol', transmission: 'Automatic', engineCC: 1500,
    bodyType: 'Sedan', color: 'Navy', assembly: 'Imported', city: 'Dubai', registeredIn: 'Dubai', status: 'available',
    featured: false,
    features: ['ABS', 'Airbags', 'Climate Control', 'Navigation', 'Panoramic Roof', 'Premium Audio', 'LED Headlights'],
    description: 'GCC specs, agency maintained.',
    createdAt: now - 20 * day,
  },
];
