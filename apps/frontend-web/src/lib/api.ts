import {
  AuthResponse,
  LogoutResponse,
  RegisterRequest,
  LoginRequest,
  User,
} from "@shared/auth";
import {
  Product,
  ProductWithReviews,
  Review,
  CreateReviewRequest,
} from "@shared/products";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
if (!BASE_URL) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL is not set");
}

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

  products: {
    async getAll(params?: {
      category?: string;
      limit?: number;
      offset?: number;
    }): Promise<{ products: Product[] }> {
      const queryParams = new URLSearchParams();
      if (params?.category) queryParams.append("category", params.category);
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.offset)
        queryParams.append("offset", params.offset.toString());

      const response = await fetch(
        `${BASE_URL}/products${queryParams.toString() ? `?${queryParams}` : ""}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      return handleResponse<{ products: Product[] }>(response);
    },

    async getById(id: string): Promise<{ product: ProductWithReviews }> {
      const response = await fetch(`${BASE_URL}/products/${id}`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ product: ProductWithReviews }>(response);
    },

    async createReview(
      productId: string,
      data: CreateReviewRequest
    ): Promise<{ review: Review }> {
      const response = await fetch(`${BASE_URL}/products/${productId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });
      return handleResponse<{ review: Review }>(response);
    },

    async getReviews(productId: string): Promise<{ reviews: Review[] }> {
      const response = await fetch(
        `${BASE_URL}/products/${productId}/reviews`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      return handleResponse<{ reviews: Review[] }>(response);
    },

    async getRecommendations(
      productId: string,
      limit?: number
    ): Promise<{ products: Product[] }> {
      const queryParams = new URLSearchParams();
      if (limit) queryParams.append("limit", limit.toString());

      const response = await fetch(
        `${BASE_URL}/products/${productId}/recommendations${queryParams.toString() ? `?${queryParams}` : ""}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      return handleResponse<{ products: Product[] }>(response);
    },
  },
};

export { ApiError };
