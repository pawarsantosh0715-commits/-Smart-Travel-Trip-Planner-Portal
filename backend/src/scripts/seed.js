import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { DESTINATIONS } from '../data/destinationsData.js';
import { User, Destination, Package, Itinerary, Booking } from '../models/index.js';

export function buildSeedItems() {
  return DESTINATIONS.map((dest) => ({
    destination: {
      name: dest.name,
      city: dest.city,
      country: dest.country,
      category: dest.category,
      description: dest.description,
      bestTimeToVisit: dest.best_time_to_visit,
      imageUrl: dest.image_url,
    },
    packages: dest.packages.map((pkg, pkgIdx) => {
      const duration = Math.max(1, Number(pkg.duration_days) || 3);
      const itineraries = Array.from({ length: duration }, (_, dayIdx) => ({
        dayNumber: dayIdx + 1,
        activityTitle:
          dayIdx === 0
            ? `${dest.city} Arrival & Welcome Tour`
            : dayIdx === duration - 1
              ? `${dest.city} Local Market & Departure`
              : `${pkg.title} — Day ${dayIdx + 1} Exploration`,
        activityDescription: pkg.description,
        mealIncluded: dayIdx === 0 ? 'Dinner' : 'Breakfast',
        stayLocation: dest.city,
      }));

      return {
        package: {
          title: pkg.title,
          description: pkg.description,
          durationDays: duration,
          pricePerPerson: Number(pkg.price_per_person),
          maxGroupSize: Number(pkg.max_group_size) || 20,
          isAvailable: pkg.is_available !== false,
        },
        itineraries,
        bookingsCount: 3 + (pkgIdx % 4),
      };
    }),
  }));
}

export async function seed() {
  await connectDB();

  await Promise.all([
    Destination.syncIndexes(),
    Package.syncIndexes(),
    Booking.syncIndexes(),
  ]);

  let demoUser = await User.findOne({ email: 'demo@smarttravel.com' });
  if (!demoUser) {
    demoUser = await User.create({
      fullName: 'Demo Traveler',
      email: 'demo@smarttravel.com',
      passwordHash: 'demo-seeded-hash',
      role: 'customer',
    });
  }

  const seedItems = buildSeedItems();
  let seededPackagesCount = 0;

  for (const item of seedItems) {
    const dest = await Destination.findOneAndUpdate(
      { name: item.destination.name, country: item.destination.country },
      { $set: item.destination },
      { upsert: true, new: true }
    );

    for (const pkgEntry of item.packages) {
      const pkg = await Package.findOneAndUpdate(
        { title: pkgEntry.package.title, destination: dest._id },
        { $set: { ...pkgEntry.package, destination: dest._id } },
        { upsert: true, new: true }
      );
      seededPackagesCount += 1;

      for (const day of pkgEntry.itineraries) {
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

      const missingBookings = Math.max(0, pkgEntry.bookingsCount - existingBookings);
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
  }

  console.log(
    `Seeded ${seedItems.length} destinations and ${seededPackagesCount} tour packages with itineraries, bookings, and synced indexes.`
  );
  await mongoose.disconnect();
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  seed().catch(async (error) => {
    console.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  });
}
