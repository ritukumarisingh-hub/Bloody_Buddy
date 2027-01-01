import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({

    blood_group: {
        type: String,
        required: true
    },
    blood_units_requested: {
        type: Number,
        required: true
    },
    blood_units_fulfilled: {
        type: Number,
        default: 0,
    },
    requested_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    phone: {
        type: String,
        required: true,
        maxLength: 10,
        minLength: 10
    },
    address: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    pincode: {
        type: String,
        required: true,
        maxLength: 6,
        minLength: 6
    },
    accepted_by: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    fulfilled_by: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    send_to: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: {
        type: String,
        enum: ['open', 'closed'],
        default: 'open'
    }

}, {
    timestamps: true
});

export default mongoose.model('Request', requestSchema);