require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const connectDB = require('../config/db');

const vehicles = [
  {
    name: 'Toyota Fortuner',
    type: 'jeep',
    brand: 'Toyota',
    model: 'Fortuner',
    year: 2023,
    pricePerDay: 8500,
    description: 'A powerful and luxurious SUV perfect for exploring the rugged terrains of Nepal. Equipped with 4WD, spacious cabin, and premium comfort features.',
    images: [
      'https://images.unsplash.com/photo-1625231334168-25ceb607e113?w=800',
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
    ],
    features: ['4WD', 'GPS Navigation', 'Bluetooth', 'Cruise Control', 'Leather Seats', 'Sunroof'],
    seats: 7,
    transmission: 'automatic',
    fuelType: 'diesel',
    available: true,
    location: 'Kathmandu',
    rating: 4.8,
    totalReviews: 47,
  },
  {
    name: 'Hyundai Creta',
    type: 'car',
    brand: 'Hyundai',
    model: 'Creta',
    year: 2024,
    pricePerDay: 4500,
    description: 'A stylish and fuel-efficient compact SUV ideal for city drives and short trips. Features modern safety tech and a comfortable interior.',
    images: [
      'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800',
      'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800',
    ],
    features: ['Airbags', 'ABS', 'Bluetooth', 'Rearview Camera', 'Touchscreen'],
    seats: 5,
    transmission: 'automatic',
    fuelType: 'petrol',
    available: true,
    location: 'Kathmandu',
    rating: 4.5,
    totalReviews: 32,
  },
  {
    name: 'Mahindra Scorpio',
    type: 'jeep',
    brand: 'Mahindra',
    model: 'Scorpio N',
    year: 2023,
    pricePerDay: 6000,
    description: 'Built for adventure. The Scorpio N handles mountain roads with ease and offers robust performance for off-road journeys across Nepal.',
    images: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800',
    ],
    features: ['4WD', 'Hill Assist', 'ABS', 'Power Windows', 'Roof Rails'],
    seats: 7,
    transmission: 'manual',
    fuelType: 'diesel',
    available: true,
    location: 'Pokhara',
    rating: 4.3,
    totalReviews: 28,
  },
  {
    name: 'Honda City',
    type: 'car',
    brand: 'Honda',
    model: 'City',
    year: 2024,
    pricePerDay: 3500,
    description: 'Elegant sedan with refined performance and excellent fuel economy. Perfect for business trips and comfortable city travel.',
    images: [
      'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800',
    ],
    features: ['Honda Sensing', 'Lane Watch', 'Apple CarPlay', 'Keyless Entry'],
    seats: 5,
    transmission: 'automatic',
    fuelType: 'petrol',
    available: true,
    location: 'Kathmandu',
    rating: 4.6,
    totalReviews: 56,
  },
  {
    name: 'Royal Enfield Himalayan',
    type: 'bike',
    brand: 'Royal Enfield',
    model: 'Himalayan 450',
    year: 2024,
    pricePerDay: 2000,
    description: 'The ultimate adventure motorcycle built for the Himalayas. Tackles any terrain with confidence and delivers an unforgettable riding experience.',
    images: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800',
    ],
    features: ['ABS', 'Tripper Navigation', 'Windshield', 'Panniers Compatible'],
    seats: 2,
    transmission: 'manual',
    fuelType: 'petrol',
    available: true,
    location: 'Kathmandu',
    rating: 4.7,
    totalReviews: 63,
  },
  {
    name: 'KTM Duke 390',
    type: 'bike',
    brand: 'KTM',
    model: 'Duke 390',
    year: 2024,
    pricePerDay: 1800,
    description: 'A sporty naked bike that combines thrilling performance with everyday usability. Sharp handling for winding mountain roads.',
    images: [
      'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=800',
      'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=800',
    ],
    features: ['ABS', 'TFT Display', 'Quick Shifter', 'LED Lighting'],
    seats: 2,
    transmission: 'manual',
    fuelType: 'petrol',
    available: true,
    location: 'Kathmandu',
    rating: 4.4,
    totalReviews: 41,
  },
  {
    name: 'Tata Nexon EV',
    type: 'car',
    brand: 'Tata',
    model: 'Nexon EV Max',
    year: 2024,
    pricePerDay: 5000,
    description: 'Go green with Nepal\'s most popular electric SUV. Zero emissions, impressive range, and a tech-packed cabin for modern travelers.',
    images: [
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
      'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800',
    ],
    features: ['Electric', 'Regenerative Braking', 'Connected Car', 'Sunroof', 'Fast Charging'],
    seats: 5,
    transmission: 'automatic',
    fuelType: 'electric',
    available: true,
    location: 'Kathmandu',
    rating: 4.5,
    totalReviews: 19,
  },
  {
    name: 'Toyota HiAce',
    type: 'car',
    brand: 'Toyota',
    model: 'HiAce',
    year: 2022,
    pricePerDay: 12000,
    description: 'Spacious passenger van ideal for group tours and family trips across Nepal. Comfortable seating and reliable performance on long journeys.',
    images: [
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0abb?w=800',
    ],
    features: ['AC', 'Power Steering', 'Spacious Interior', 'Large Luggage Space'],
    seats: 12,
    transmission: 'manual',
    fuelType: 'diesel',
    available: true,
    location: 'Kathmandu',
    rating: 4.2,
    totalReviews: 15,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Vehicle.deleteMany({});

    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@vehiclerentalnepal.com',
      password: 'admin123',
      phone: '9801234567',
      role: 'admin',
    });
    console.log(`Admin created: ${admin.email}`);

    // Create demo customer
    const customer = await User.create({
      name: 'Ram Shrestha',
      email: 'ram@example.com',
      password: 'customer123',
      phone: '9807654321',
      role: 'customer',
    });
    console.log(`Customer created: ${customer.email}`);

    // Create vehicles
    const createdVehicles = await Vehicle.insertMany(vehicles);
    console.log(`${createdVehicles.length} vehicles seeded`);

    console.log('\n--- Seed Complete ---');
    console.log('Admin login:    admin@vehiclerentalnepal.com / admin123');
    console.log('Customer login: ram@example.com / customer123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
