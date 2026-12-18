import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User, Destination, Package, Itinerary, Booking } from '../models/index.js';

const SEED_ITEMS = [
  {
    destination: {
      name: 'Goa',
      city: 'Panaji',
      country: 'India',
      category: 'Beach',
      description: 'Enjoy beautiful beaches, Portuguese heritage, and vibrant coastal life.',
      bestTimeToVisit: 'Winter (Nov - Feb)',
      imageUrl: '/home/goa.jpg',
    },
    package: {
      title: 'Goa Beach Escape',
      description: 'Enjoy beautiful beaches and relaxing moments.',
      durationDays: 3,
      pricePerPerson: 8999,
      maxGroupSize: 20,
      isAvailable: true,
    },
    itineraries: [
      { dayNumber: 1, activityTitle: 'Calangute & Baga Beach Arrival', mealIncluded: 'Dinner', stayLocation: 'North Goa' },
      { dayNumber: 2, activityTitle: 'Fort Aguada & Sunset Cruise', mealIncluded: 'Breakfast', stayLocation: 'North Goa' },
      { dayNumber: 3, activityTitle: 'Old Goa Churches & Departure', mealIncluded: 'Breakfast', stayLocation: 'Panaji' },
    ],
    bookingsCount: 5,
  },
  {
    destination: {
      name: 'Dubai',
      city: 'Dubai',
      country: 'UAE',
      category: 'City',
      description: 'Explore luxury, shopping, iconic skyscrapers, and desert adventures.',
      bestTimeToVisit: 'Winter (Nov - Mar)',
      imageUrl: '/home/du1.jpg',
    },
    package: {
      title: 'Dubai Luxury Tour',
      description: 'Explore luxury, shopping, and desert adventures.',
      durationDays: 5,
      pricePerPerson: 24999,
      maxGroupSize: 16,
      isAvailable: true,
    },
    itineraries: [
      { dayNumber: 1, activityTitle: 'Marina Dhow Cruise', mealIncluded: 'Dinner', stayLocation: 'Dubai Marina' },
      { dayNumber: 2, activityTitle: 'Burj Khalifa & Dubai Mall', mealIncluded: 'Breakfast', stayLocation: 'Downtown Dubai' },
      { dayNumber: 3, activityTitle: 'Desert Safari & BBQ', mealIncluded: 'All Meals', stayLocation: 'Downtown Dubai' },
      { dayNumber: 4, activityTitle: 'Palm Jumeirah & Atlantis', mealIncluded: 'Breakfast', stayLocation: 'Dubai Marina' },
      { dayNumber: 5, activityTitle: 'Gold Souk & Departure', mealIncluded: 'Breakfast', stayLocation: 'Dubai' },
    ],
    bookingsCount: 7,
  },
  {
    destination: {
      name: 'Manali',
      city: 'Manali',
      country: 'India',
      category: 'Mountain',
      description: 'Discover snow-capped mountains, Solang Valley, and riverside cafes.',
      bestTimeToVisit: 'Summer (Apr - Jun)',
      imageUrl: '/home/manali.jpg',
    },
    package: {
      title: 'Manali Mountain Trip',
      description: 'Discover mountains and beautiful snowy views.',
      durationDays: 4,
      pricePerPerson: 12999,
      maxGroupSize: 18,
      isAvailable: true,
    },
    itineraries: [
      { dayNumber: 1, activityTitle: 'Mall Road & Hadimba Temple', mealIncluded: 'Dinner', stayLocation: 'Old Manali' },
      { dayNumber: 2, activityTitle: 'Solang Valley Adventure', mealIncluded: 'Breakfast', stayLocation: 'Old Manali' },
      { dayNumber: 3, activityTitle: 'Atal Tunnel & Sissu Excursion', mealIncluded: 'Breakfast', stayLocation: 'Manali' },
      { dayNumber: 4, activityTitle: 'Vashisht Hot Springs & Departure', mealIncluded: 'Breakfast', stayLocation: 'Manali' },
    ],
    bookingsCount: 4,
  },
  {
    destination: {
      name: 'Bali',
      city: 'Ubud',
      country: 'Indonesia',
      category: 'Beach',
      description: 'Experience tropical beaches, emerald rice terraces, and island temples.',
      bestTimeToVisit: 'Summer (May - Sep)',
      imageUrl: '/home/bali.webp',
    },
    package: {
      title: 'Bali Tropical Holiday',
      description: 'Experience tropical beaches and island beauty.',
      durationDays: 6,
      pricePerPerson: 29999,
      maxGroupSize: 14,
      isAvailable: true,
    },
    itineraries: [
      { dayNumber: 1, activityTitle: 'Seminyak Beach Check-in', mealIncluded: 'Dinner', stayLocation: 'Seminyak' },
      { dayNumber: 2, activityTitle: 'Ubud Monkey Forest & Rice Terraces', mealIncluded: 'Breakfast', stayLocation: 'Ubud' },
      { dayNumber: 3, activityTitle: 'Nusa Penida Island Hopping', mealIncluded: 'Lunch', stayLocation: 'Seminyak' },
      { dayNumber: 4, activityTitle: 'Uluwatu Temple & Kecak Dance', mealIncluded: 'Breakfast', stayLocation: 'Uluwatu' },
      { dayNumber: 5, activityTitle: 'Water Sports at Tanjung Benoa', mealIncluded: 'Breakfast', stayLocation: 'Seminyak' },
      { dayNumber: 6, activityTitle: 'Kuta Market & Departure', mealIncluded: 'Breakfast', stayLocation: 'Kuta' },
    ],
    bookingsCount: 8,
  },
  {
    destination: {
      name: 'Kashmir',
      city: 'Srinagar',
      country: 'India',
      category: 'Mountain',
      description: 'Enjoy scenic valleys, Dal Lake shikara rides, and alpine meadows.',
      bestTimeToVisit: 'Spring (Mar - May)',
      imageUrl: '/home/kashmir.jpg',
    },
    package: {
      title: 'Kashmir Paradise',
      description: 'Enjoy scenic valleys and unforgettable landscapes.',
      durationDays: 5,
      pricePerPerson: 15999,
      maxGroupSize: 16,
      isAvailable: true,
    },
    itineraries: [
      { dayNumber: 1, activityTitle: 'Dal Lake Shikara Ride', mealIncluded: 'Dinner', stayLocation: 'Srinagar Houseboat' },
      { dayNumber: 2, activityTitle: 'Gulmarg Gondola & Snow Point', mealIncluded: 'Breakfast', stayLocation: 'Gulmarg' },
      { dayNumber: 3, activityTitle: 'Pahalgam Betaab Valley', mealIncluded: 'Breakfast', stayLocation: 'Pahalgam' },
      { dayNumber: 4, activityTitle: 'Mughal Gardens Tour', mealIncluded: 'Breakfast', stayLocation: 'Srinagar' },
      { dayNumber: 5, activityTitle: 'Local Handicrafts & Departure', mealIncluded: 'Breakfast', stayLocation: 'Srinagar' },
    ],
    bookingsCount: 6,
  },
  {
    destination: {
      name: 'Switzerland',
      city: 'Interlaken',
      country: 'Switzerland',
      category: 'Adventure',
      description: 'Explore stunning Alpine peaks, scenic trains, and historic cities.',
      bestTimeToVisit: 'Summer (Jun - Aug)',
      imageUrl: '/home/swit.jpg',
    },
    package: {
      title: 'Switzerland Dream Tour',
      description: 'Explore stunning mountains and beautiful cities.',
      durationDays: 7,
      pricePerPerson: 49999,
      maxGroupSize: 12,
      isAvailable: true,
    },
    itineraries: [
      { dayNumber: 1, activityTitle: 'Zurich Old Town Walk', mealIncluded: 'Dinner', stayLocation: 'Zurich' },
      { dayNumber: 2, activityTitle: 'Lucerne & Lake Cruise', mealIncluded: 'Breakfast', stayLocation: 'Lucerne' },
      { dayNumber: 3, activityTitle: 'Mount Titlis Cable Car', mealIncluded: 'Breakfast', stayLocation: 'Lucerne' },
      { dayNumber: 4, activityTitle: 'Interlaken Scenic Train', mealIncluded: 'Breakfast', stayLocation: 'Interlaken' },
      { dayNumber: 5, activityTitle: 'Jungfraujoch Top of Europe', mealIncluded: 'All Meals', stayLocation: 'Interlaken' },
      { dayNumber: 6, activityTitle: 'Zermatt & Matterhorn View', mealIncluded: 'Breakfast', stayLocation: 'Zermatt' },
      { dayNumber: 7, activityTitle: 'Geneva Lakefront & Departure', mealIncluded: 'Breakfast', stayLocation: 'Geneva' },
    ],
    bookingsCount: 9,
  },
];

async function seed() {
  await connectDB();

  let demoUser = await User.findOne({ email: 'demo@smarttravel.com' });
  if (!demoUser) {
    demoUser = await User.create({
      fullName: 'Demo Traveler',
      email: 'demo@smarttravel.com',
      passwordHash: 'demo-seeded-hash',
      role: 'customer',
    });
  }

  for (const item of SEED_ITEMS) {
    const dest = await Destination.findOneAndUpdate(
      { name: item.destination.name, country: item.destination.country },
      { $set: item.destination },
      { upsert: true, new: true }
    );

    const pkg = await Package.findOneAndUpdate(
      { title: item.package.title, destination: dest._id },
      { $set: { ...item.package, destination: dest._id } },
      { upsert: true, new: true }
    );

    for (const day of item.itineraries) {
      await Itinerary.findOneAndUpdate(
        { package: pkg._id, dayNumber: day.dayNumber },
        { $set: { ...day, package: pkg._id } },
        { upsert: true, new: true }
      );
    }

    const existingBookings = await Booking.countDocuments({
      package: pkg._id,
      bookingStatus: { $ne: 'Cancelled' },
    });

    const missingBookings = Math.max(0, item.bookingsCount - existingBookings);
    for (let i = 0; i < missingBookings; i += 1) {
      await Booking.create({
        bookingReference: `ST-SEED-${pkg._id.toString().slice(-6).toUpperCase()}-${i + 1}`,
        user: demoUser._id,
        package: pkg._id,
        travelDate: new Date(Date.now() + (i + 7) * 86400000),
        numTravelers: 2,
        travelers: [
          {
            fullName: demoUser.fullName,
            age: 28,
            gender: 'Prefer not to say',
            email: demoUser.email,
          },
          {
            fullName: 'Guest Traveler',
            age: 26,
            gender: 'Prefer not to say',
          },
        ],
        totalAmount: pkg.pricePerPerson * 2,
        bookingStatus: 'Confirmed',
        paymentStatus: 'Paid',
      });
    }
  }

  console.log(`Seeded ${SEED_ITEMS.length} destinations, packages, itineraries, and bookings.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.disconnect();
  process.exit(1);
});
