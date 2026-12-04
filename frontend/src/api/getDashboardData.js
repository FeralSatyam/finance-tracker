
import api from "../api/axios.js";

export const getDashboardData = async () => {
    const response = await api.get('/users/dashboard');
    return response.data;
};