export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  id?: number;
  userId?: number;
  username?: string;
  email?: string;
}

export interface AuthUser {
  id?: number;
  username: string;
  email: string;
}