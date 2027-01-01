import AxiosInstance from "../config/axios";

export const getUserRequests = async() => {
    const response = await AxiosInstance.get("/requests/get-requests");
    if (!response.data.error)
        return response.data.data;
    throw new Error(response.data.message || "Error fetching requests");
}

export const getUserDonations = async() => {
    const response = await AxiosInstance.get("/requests/get-donations");
    if (!response.data.error)
        return response.data.data;
    throw new Error(response.data.message || "Error fetching donations");
}

export const getUserActiveRequests = async() => {
    const response = await AxiosInstance.get("/requests/get-active-requests");
    if (!response.data.error)
        return response.data.data;
    return response.data.message;
}

export const createRequest = async(payload) => {
    const response = await AxiosInstance.post("/requests/create", payload);
    if (!response.data.error)
        return response.data.data;
    throw new Error(response.data.message || "Error creating request");
}

export const updateRequest = async(id, payload) => {
    const response = await AxiosInstance.patch(`/requests/update/${id}`, payload);
    if (!response.data.error)
        return response.data.message;
    throw new Error(response.data.message || "Error updating request");
}