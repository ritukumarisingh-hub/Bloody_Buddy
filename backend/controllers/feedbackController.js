import Feedback from '../models/feedbackSchema.js';

export const submitFeedback = async(req, res) => {
    try {
        const { name, email, feedback } = req.body;

        await Feedback.create({
            name: name,
            email: email,
            feedback: feedback
        });

        console.log("Feedback submitted successfully");
        res.status(201).json({
            error: false,
            message: "Feedback submitted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: true, message: "Error submitting feedback" });
    }
}

export const getAllFeedback = async(req, res) => {
    try {
        const feedbacks = await Feedback.find();
        res.status(200).json({
            data: feedbacks.map(feedback => ({
                name: feedback.name,
                email: feedback.email,
                feedback: feedback.feedback
            })),
            message: "all feedbacks fetched successfully",
            error: false,
        });
    } catch (error) {
        res.status(500).json({
            message: "Error fetching feedback",
            error: true,
        });
    }
}