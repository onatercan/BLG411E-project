import {
  AuthResponse,
  LogoutResponse,
  RegisterRequest,
  LoginRequest,
  User,
} from "@shared/auth";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
if (!BASE_URL) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL is not set");
}
console.log("BASE_URL", BASE_URL);

class ApiError extends Error {
  constructor(message: string, public status: number, public response?: any) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch((err: unknown) => ({
      message: err instanceof Error ? err.message : "Unknown error",
    }));
    throw new ApiError(
      error?.message || `HTTP ${response.status}`,
      response.status,
      error
    );
  }
  return response.json();
}

export const api = {
  auth: {
    async register(data: RegisterRequest): Promise<AuthResponse> {
      const response = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      return handleResponse<AuthResponse>(response);
    },

    async login(data: LoginRequest): Promise<AuthResponse> {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      return handleResponse<AuthResponse>(response);
    },

    async logout(): Promise<LogoutResponse> {
      const response = await fetch(`${BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      return handleResponse<LogoutResponse>(response);
    },

    async getMe(): Promise<{ user: User | null }> {
      const response = await fetch(`${BASE_URL}/auth/me`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ user: User | null }>(response);
    },
  },
};

export { ApiError };
