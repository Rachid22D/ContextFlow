export interface SaltResponse {
    public_salt: string;
}

export interface RegisterResponse {
    message: string;
}

export interface LoginResponse {
    access: string;
    refresh: string;
}