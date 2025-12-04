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
      page?: number;
      limit?: number;
      search?: string;
      category?: string; // Comma-separated categories
      brand?: string; // Comma-separated brands (from specifications.Brand)
      seller?: string; // Comma-separated sellers (from seller.name)
      minPrice?: number;
      maxPrice?: number;
      inStock?: boolean;
      discountOnly?: boolean;
      rating?: number;
      sort?: 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'discount' | 'az' | 'za';
      attributes?: string;
    }): Promise<{ products: Product[]; total: number; page: number; limit: number; totalPages: number }> {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append("page", params.page.toString());
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.search) queryParams.append("search", params.search);
      if (params?.category) queryParams.append("category", params.category);
      if (params?.brand) queryParams.append("brand", params.brand);
      if (params?.seller) queryParams.append("seller", params.seller);
      if (params?.minPrice !== undefined) queryParams.append("minPrice", params.minPrice.toString());
      if (params?.maxPrice !== undefined) queryParams.append("maxPrice", params.maxPrice.toString());
      if (params?.inStock !== undefined) queryParams.append("inStock", params.inStock.toString());
      if (params?.discountOnly !== undefined) queryParams.append("discountOnly", params.discountOnly.toString());
      if (params?.rating !== undefined) queryParams.append("rating", params.rating.toString());
      if (params?.sort) queryParams.append("sort", params.sort);
      if (params?.attributes) queryParams.append("attributes", params.attributes);

      const response = await fetch(
        `${BASE_URL}/products${queryParams.toString() ? `?${queryParams}` : ""}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      return handleResponse<{ products: Product[]; total: number; page: number; limit: number; totalPages: number }>(response);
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
