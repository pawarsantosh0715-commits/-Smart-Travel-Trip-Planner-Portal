import mongoose from 'mongoose';

const itineraryDaySchema = new mongoose.Schema(
  {
    dayNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    activityTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    activityDescription: {
      type: String,
      trim: true,
    },
    mealIncluded: {
      type: String,
      enum: ['None', 'Breakfast', 'Lunch', 'Dinner', 'All Meals'],
      default: 'Breakfast',
    },
    stayLocation: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    estimatedCost: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const customItinerarySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 150,
    },
    travelers: {
      type: Number,
      min: 1,
      default: 1,
    },
    hotelTier: {
      type: String,
      enum: ['Standard', 'Deluxe', 'Luxury'],
      default: 'Standard',
    },
    cabAddon: {
      type: Boolean,
      default: false,
    },
    days: {
      type: [itineraryDaySchema],
      required: true,
      validate: {
        validator(days) {
          return Array.isArray(days) && days.length > 0;
        },
        message: 'At least one day schedule is required',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

export default mongoose.model('CustomItinerary', customItinerarySchema);
