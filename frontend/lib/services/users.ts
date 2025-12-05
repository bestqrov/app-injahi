import api from '../api';
import type { User, UserFormData, ApiResponse } from '@/types';

export async function getUsers(): Promise<User[]> {
    const response = await api.get<ApiResponse<User[]>>('/users');
    return response.data.data;
}

export async function getUserById(id: string): Promise<User> {
    const response = await api.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data;
}

export async function createUser(data: UserFormData): Promise<User> {
    const response = await api.post<ApiResponse<User>>('/users', data);
    return response.data.data;
}

export async function updateUser(id: string, data: Partial<UserFormData>): Promise<User> {
    const response = await api.put<ApiResponse<User>>(`/users/${id}`, data);
    return response.data.data;
}

export async function deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
}
