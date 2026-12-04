import api from "./axios";

export const createTransaction = async (transactionData) => {
    const response = await api.post('/transactions', transactionData);
    return response.data;
};

export const getTransaction = async () => {
    const response = await api.get('/transactions');
    return response.data;
};

export const updateTransaction = async (id, changes) => {
    const response = await api.patch(`/transactions/${id}`, changes);
    return response.data;
};

export const deleteTransaction = async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
};