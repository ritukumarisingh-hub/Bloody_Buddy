import User from '../models/userSchema.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const signupUser = async(req, res) => {
    try {
        console.log("HIi");
        const { name, email, password, blood_group, date_of_birth, phone, address, city, state, pincode } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const createdUser = await User.create({
            name: name,
            email: email,
            password: hashedPassword,
            blood_group: blood_group,
            phone: phone,
            date_of_birth: date_of_birth,
            address: address,
            city: city,
            state: state,
            pincode: pincode
        });

        const token = jwt.sign({ id: createdUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' })

        console.log("User signed up successfully");
        res.status(201).json({
            data: {
                token: token,
                user: {
                    _id: createdUser._id,
                    name: createdUser.name,
                    email: createdUser.email,
                }
            },
            error: false,
            message: "User signed up successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: true,
            message: "Error signing up user"
        });
    }
}

export const loginUser = async(req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(404).json({
                error: true,
                message: "User not found"
            });
        } else {
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(401).json({ message: "Invalid password" });
            } else {
                // Generate JWT token
                const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
                res.status(200).json({
                    data: {
                        token: token,
                        user: {
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                        }
                    },
                    message: "User logged in successfully",
                    error: false,
                });
            }
        }

    } catch (error) {
        res.status(500).json({
            error: true,
            message: "Error logging in user"
        });
    }
}

export const getCurrentUser = async(req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) {
            return res.status(404).json({ error: true, message: 'User not found' });
        }

        return res.status(200).json({ data: user, error: false, message: 'Profile loaded' });
    } catch (error) {
        return res.status(500).json({ error: true, message: 'Unable to load profile' });
    }
};

export const updateCurrentUser = async(req, res) => {
    try {
        const allowedFields = [
            'name', 'email', 'phone', 'blood_group', 'date_of_birth',
            'address', 'city', 'state', 'pincode'
        ];
        const updates = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = typeof req.body[field] === 'string' ?
                    req.body[field].trim() :
                    req.body[field];
            }
        }

        if (updates.phone !== undefined && !/^\d{10}$/.test(updates.phone)) {
            return res.status(400).json({ error: true, message: 'Phone number must contain exactly 10 digits' });
        }
        if (updates.pincode !== undefined && !/^\d{6}$/.test(updates.pincode)) {
            return res.status(400).json({ error: true, message: 'Pincode must contain exactly 6 digits' });
        }

        const user = await User.findByIdAndUpdate(req.userId, updates, {
            new: true,
            runValidators: true,
        }).select('-password');

        if (!user) {
            return res.status(404).json({ error: true, message: 'User not found' });
        }

        return res.status(200).json({ data: user, error: false, message: 'Profile updated successfully' });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: true, message: 'An account already uses that email address' });
        }
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ error: true, message: 'Please check the profile details and try again' });
        }
        return res.status(500).json({ error: true, message: 'Unable to update profile' });
    }
};