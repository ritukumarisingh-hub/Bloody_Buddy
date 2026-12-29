import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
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
    blood_group: {
        type: String,
        required: true
    },
    date_of_birth: {
        type: Date,
        required: true
    }


}, {
    timestamps: true
});

export default mongoose.model('User', userSchema);