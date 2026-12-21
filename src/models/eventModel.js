import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'EventHost', required: true },
  eventName: { type: String, required: true, maxlength: 100 },
  description: String,
  category: {
     type: String,
     required: true
    },
  price: String,
  image: { type: String,
    required: false
   },
  location: String,
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  
    
  // Metadata
  status: { type: String, enum: ['upcoming', 'completed', 'cancelled'], default: 'upcoming' },
  reviewedByAdmin: { type: Boolean, default: false }
}, { timestamps: true });

// Index for filtering events
eventSchema.index({ status: 1, startDate: 1 });

export default mongoose.model('Event', eventSchema);