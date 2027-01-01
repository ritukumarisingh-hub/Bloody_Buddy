import AxiosInstance from "../config/axios"

export const getReviews = async() => {
    const response = await AxiosInstance.get("/feedback/all");
    if (!response.data.error) {
        return response.data.data;

    }
    throw new Error(response.data.message || "Error fetching reviews");

}
export const saveReviews = async(payload) => {
    await AxiosInstance.post("/feedback/submit", payload);
}