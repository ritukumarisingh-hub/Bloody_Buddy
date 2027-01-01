import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
    donated_to: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

export default mongoose.model('Donation', donationSchema);