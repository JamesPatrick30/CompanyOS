import type {
    LoginRequest,
    SignUpRequest,
    LoginResponse
} from '@repo/types';

import { apiFetch } from './fetcher';

export function login(data: LoginRequest) {
    return apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: data,
    });
}

export function signUp(data: SignUpRequest) {
    return apiFetch<{ success: boolean; message: string }>(
        '/auth/register',
        {
            method: 'POST',
            body: JSON.stringify(data),
        },
    );
}