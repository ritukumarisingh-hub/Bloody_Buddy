import Request from '../models/requestSchema.js';
import User from '../models/userSchema.js';
export const createRequest = async(req, res) => {
    try {
        const { blood_group, blood_units_requested, phone, address, city, state, pincode } = req.body;

        //find all users with the same blood group within the same city
        const users = await User.find({
            blood_group: blood_group,
            city: city,
            _id: { $ne: req.userId }
        });
        const sendTo = users.map(user => user._id);

        //one signal code to send notification to all users with the same blood group within the same city
        const response = await fetch(
            "https://api.onesignal.com/notifications", {

                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Key ${process.env.ONE_SIGNAL_API_KEY}`
                },
                body: JSON.stringify({
                    app_id: process.env.ONE_SIGNAL_APP_ID,
                    target_channel: "push",
                    include_aliases: { external_id: sendTo },
                    headings: { "en": "Blood Request" },
                    contents: { "en": `A blood request for ${blood_units_requested} units of ${blood_group} blood has been made in your city. Please check the app for more details.` },
                    url: "https://bloody-buddy.netlify.app/profile/active-requests"
                })
            }
        );
        const data = await response.json();
        console.log("Notification sent to users with the same blood group within the same city", data);

        await Request.create({
            blood_group: blood_group,
            blood_units_requested: parseInt(blood_units_requested),
            requested_by: req.userId,
            phone: phone,
            address: address,
            city: city,
            state: state,
            pincode: pincode,
            accepted_by: [],
            fulfilled_by: [],
            status: 'open'
        });

        console.log("Request created successfully");
        res.status(201).json({ message: "Request created successfully" });
    } catch (error) {
        console.log("Error creating request", error);
        res.status(500).json({
            error: true,
            message: "Error creating request"
        });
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

            //one signal code to send notification to all users with the same blood group within the same city
            const response = await fetch(
                "https://api.onesignal.com/notifications", {

                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Key ${process.env.ONE_SIGNAL_API_KEY}`
                    },
                    body: JSON.stringify({
                        app_id: process.env.ONE_SIGNAL_APP_ID,
                        target_channel: "push",
                        include_aliases: { external_id: [request.requested_by] },
                        headings: { "en": "Request Accepted" },
                        contents: { "en": `A donor has accepted your blood request for ${request.blood_units_requested} units of ${request.blood_group} blood. Please check the app for more details.` },
                        url: `https://bloody-buddy.netlify.app/profile/my-requests/${request._id}`
                    })
                }
            );
            const data = await response.json();
            console.log("Notification sent to users with the same blood group within the same city", data);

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
        const requests = await Request.find({ requested_by: userId })
            .populate('accepted_by', 'name phone blood_group');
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
        const userId = req.userId;
        const user = await User.findById(userId);
        const activeRequests = await Request.find({
            status: "open",
            city: user.city,
            blood_group: user.blood_group,
            requested_by: { $ne: userId }
        }).populate('requested_by', 'name email phone blood_group city state pincode');

        res.status(200).json({
            data: activeRequests || [],
            message: "Active requests fetched successfully",
            error: false,
        });



    } catch (e) {
        res.status(500).json({
            error: true,
            message: "Internal server error",
        })
    }
}