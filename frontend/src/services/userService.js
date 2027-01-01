import AxiosInstance from "../config/axios"

export const signupUser = async(payload) => {
    const response = await AxiosInstance.post("/users/signup", payload);
    if (!response.data.error)
        return response.data.data;
    return response.data.message;
}

export const loginUser = async(payload) => {
    const response = await AxiosInstance.post("/users/login", payload);
    if (!response.data.error)
        return response.data.data;
    return response.data.message;
}

export const getCurrentUser = async() => {
    const response = await AxiosInstance.get("/users/get");
    return response.data.data;
};

export const updateCurrentUser = async(payload) => {
    const response = await AxiosInstance.patch("/users/update", payload);
    return response.data.data;
};