import mongoose from 'mongoose';

const itinerarySchema = new mongoose.Schema(
  {
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: true,
    },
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
  },
  { timestamps: true }
);

// Prevent duplicate day numbers for the same package
itinerarySchema.index({ package: 1, dayNumber: 1 }, { unique: true });

export default mongoose.model('Itinerary', itinerarySchema);
