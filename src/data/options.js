export const FUELS = ['Petrol', 'Diesel', 'Hybrid', 'Plug-in Hybrid', 'Electric', 'CNG', 'LPG'];

export const TRANSMISSIONS = ['Automatic', 'Manual', 'CVT', 'DCT'];

export const BODY_TYPES = [
  'Sedan', 'Hatchback', 'SUV', 'Crossover', 'Coupe', 'Convertible', 'Pickup', 'MPV', 'Mini Van', 'Van',
  'Wagon', 'Compact', 'Truck',
];

export const ASSEMBLY = ['Local', 'Imported'];

export const CONDITIONS = ['Used', 'New', 'Reconditioned'];

export const STATUSES = [
  { value: 'available', label: 'Available' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'sold', label: 'Sold' },
];

export const CURRENCIES = ['PKR', 'USD', 'AED', 'SAR', 'GBP', 'EUR', 'JPY', 'CAD', 'AUD', 'INR'];

export const COLORS = [
  { name: 'White', hex: '#F2F2F0' },
  { name: 'Pearl White', hex: '#EDEBE4' },
  { name: 'Black', hex: '#1C1D20' },
  { name: 'Silver', hex: '#B8BEC4' },
  { name: 'Grey', hex: '#6E757C' },
  { name: 'Graphite', hex: '#41464D' },
  { name: 'Red', hex: '#B3262E' },
  { name: 'Maroon', hex: '#5E1C24' },
  { name: 'Blue', hex: '#2C5AA0' },
  { name: 'Navy', hex: '#1E2C4A' },
  { name: 'Sky Blue', hex: '#8EC5E8' },
  { name: 'Green', hex: '#2F5D45' },
  { name: 'Beige', hex: '#CDBB9A' },
  { name: 'Brown', hex: '#5C4332' },
  { name: 'Gold', hex: '#B89A5A' },
  { name: 'Bronze', hex: '#8A6A45' },
  { name: 'Orange', hex: '#F26B1D' },
  { name: 'Yellow', hex: '#E8C33A' },
];

export const colorHex = (name) =>
  COLORS.find((c) => c.name.toLowerCase() === String(name || '').toLowerCase())?.hex || '#8C969F';

export const FEATURES = [
  'ABS', 'Airbags', 'Air Conditioning', 'Climate Control', 'Alloy Rims', 'Navigation', 'Sunroof',
  'Panoramic Roof', 'Cruise Control', 'Adaptive Cruise', 'Keyless Entry', 'Push Start', 'Rear Camera',
  '360 Camera', 'Parking Sensors', 'Power Steering', 'Power Windows', 'Power Mirrors', 'Leather Seats',
  'Heated Seats', 'Ventilated Seats', 'Immobilizer', 'CarPlay / Android Auto', 'LED Headlights',
  'Fog Lights', 'Traction Control', 'Lane Assist', 'Wireless Charging', 'Premium Audio', 'Tow Bar',
];

export const CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar', 'Faisalabad', 'Multan', 'Gujranwala',
  'Sialkot', 'Quetta', 'Hyderabad', 'Bahawalpur', 'Sargodha', 'Abbottabad', 'Sukkur', 'Mardan',
  'Dubai', 'Abu Dhabi', 'Sharjah', 'Riyadh', 'Jeddah', 'Doha', 'London', 'Manchester', 'Toronto',
  'New York', 'Los Angeles', 'Sydney', 'Tokyo',
];

export const SORTS = [
  { value: 'newest', label: 'Newest listings' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'year-desc', label: 'Year: newest first' },
  { value: 'mileage-asc', label: 'Mileage: lowest first' },
];
