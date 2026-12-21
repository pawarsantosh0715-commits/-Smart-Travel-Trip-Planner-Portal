import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      enum: ['Beach', 'Mountain', 'Heritage', 'Adventure', 'City'],
      required: true,
    },
    description: {
      type: String,
    },
    bestTimeToVisit: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: 255,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 1, country: 1 });
destinationSchema.index({ category: 1 });

export default mongoose.model('Destination', destinationSchema);
