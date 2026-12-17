export interface User {
    id: string;
    email: string;
    name: string;
}

export interface changePasswordDto {
    currentPassword: string;
    newPassword: string;
}

export interface changeNameDto {
    newName: string;
}