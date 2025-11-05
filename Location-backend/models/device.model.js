// location-backend/models/Device.js
import mongoose from 'mongoose';
const DeviceSchema = new mongoose.Schema({
  deviceId: { type: String, unique: true },
  name: String,
  token: String,         // store token (or hashed in production)
  ownerUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdAt: { type: Date, default: Date.now },
  lastLocation: {
    lat: Number, lng: Number, speed: Number, ts: Number
  }
});
export default mongoose.model('Device', DeviceSchema);
