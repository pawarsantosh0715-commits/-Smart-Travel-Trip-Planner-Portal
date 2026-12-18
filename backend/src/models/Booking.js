import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },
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
    travelDate: {
      type: Date,
      required: true,
      index: true,
    },
    numTravelers: {
      type: Number,
      required: true,
      min: 1,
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
    travelerDetails: {
      fullName: { type: String, trim: true, maxlength: 100 },
      email: { type: String, trim: true, lowercase: true, maxlength: 120 },
      phone: { type: String, trim: true, maxlength: 20 },
      specialRequests: { type: String, trim: true, maxlength: 500 },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    bookingStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled'],
      default: 'Confirmed',
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Refunded'],
      default: 'Paid',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
