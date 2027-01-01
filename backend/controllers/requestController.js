import Request from '../models/requestSchema.js';

export const createRequest = async(req, res) => {
    try {
        const { blood_group, blood_units, phone, address, city, state, pincode } = req.body;
        await Request.create({
            blood_group: blood_group,
            blood_units_requested: blood_units,
            requested_by: req.userId,
            phone: phone,
            address: address,
            city: city,
            state: state,
            pincode: pincode,
            accepted_by: [],
        });
        console.log("Request created successfully");
        res.status(201).json({ message: "Request created successfully" });
    } catch (error) {
        res.status(400).json({ message: "Error creating request" });
    }
};

export const updateRequest = async(req, res) => {
    try {
        const { id } = req.params;
        const request = await Request.findById(id);
        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        // Update the request with the new data
        const updatedData = {}

        if (!Object.keys(req.body || {}).includes('fulfilled_by')) {
            updatedData.accepted_by = [...request.accepted_by, req.userId];
        } else {
            if (request.requested_by != req.userId) {
                return res.status(401).json({
                    message: "Cannot updated request!",
                })
            }
            updatedData.fulfilled_by = [...req.body.fulfilled_by];
            updatedData.blood_units_fulfilled = req.body.blood_units_fulfilled;
            updatedData.status = req.body.status;
        }

        await Request.findByIdAndUpdate(id, updatedData);
        res.status(200).json({ message: "Request updated successfully" });

    } catch (error) {
        res.status(400).json({ message: "Error updating request" });
    }
}

export const getRequestsByUserId = async(req, res) => {
    try {
        const userId = req.userId;
        const requests = await Request.find({ requested_by: userId });
        res.status(200).json({
            data: requests,
            message: "Requests fetched successfully",
            error: false,
        });
    } catch (error) {
        res.status(400).json({
            error: true,
            message: "Error fetching requests"
        });
    }
}

export const getDonationsByUserId = async(req, res) => {
    try {
        const userId = req.userId;
        const donations = await Request.find({ status: "closed", fulfilled_by: { $in: [userId] } });
        res.status(200).json({
            data: donations || [],
            message: "Donations fetched successfully",
            error: false,
        });
    } catch (error) {
        res.status(400).json({ error: true, message: "Error fetching donations" });
    }
}

export const getActiveRequestsByUserId = async(req, res) => {
    try {



    } catch (e) {
        res.status(500).json({
            error: true,
            message: "Internal server error",
        })
    }
}