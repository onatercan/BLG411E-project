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
import { z } from "zod";

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8080';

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

// Local order/address/payment types (backend counterparts expected to match)
export enum OrderStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  PAID = "PAID",
  PROCESSING = "PROCESSING",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export const ShippingAddressSchema = z.object({
  street: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  country: z.string(),
});
export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;

export const CheckoutItemSchema = z.object({
  productVariantId: z.string(),
  productName: z.string(),
  price: z.number(),
  quantity: z.number().int().positive(),
});
export type CheckoutItem = z.infer<typeof CheckoutItemSchema>;

export const CreateOrderRequestSchema = z.object({
  shippingAddress: ShippingAddressSchema,
  items: z.array(CheckoutItemSchema).min(1),
  totalAmount: z.number().positive(),
});
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>;

export interface OrderItem {
  id: string;
  orderId: string;
  productVariantId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  items?: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  label?: string | null;
}

export interface PaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expiryMonth?: number | null;
  expiryYear?: number | null;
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
  orders: {
    async getMyOrders(params?: {
      limit?: number;
      offset?: number;
      status?: string;
    }): Promise<{ orders: Order[] }> {
      const queryParams = new URLSearchParams();
      if (params?.limit) queryParams.append("limit", params.limit.toString());
      if (params?.offset) queryParams.append("offset", params.offset.toString());
      if (params?.status) queryParams.append("status", params.status);

      const response = await fetch(
        `${BASE_URL}/orders/me${queryParams.toString() ? `?${queryParams}` : ""}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      return handleResponse<{ orders: Order[] }>(response);
    },

    async getMyOrder(id: string): Promise<{ order: Order }> {
      const response = await fetch(`${BASE_URL}/orders/me/${id}`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ order: Order }>(response);
    },

    async getById(id: string): Promise<{ order: Order }> {
      const response = await fetch(`${BASE_URL}/orders/${id}`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ order: Order }>(response);
    },

    async create(data: CreateOrderRequest): Promise<{ order: Order }> {
      const parsed = CreateOrderRequestSchema.parse(data);
      const response = await fetch(`${BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(parsed),
      });
      return handleResponse<{ order: Order }>(response);
    },
  },

  addresses: {
    async getAll(): Promise<{ addresses: Address[] }> {
      const response = await fetch(`${BASE_URL}/addresses`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ addresses: Address[] }>(response);
    },
    async getById(id: string): Promise<{ address: Address }> {
      const response = await fetch(`${BASE_URL}/addresses/${id}`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ address: Address }>(response);
    },
  },

  paymentMethods: {
    async getAll(): Promise<{ paymentMethods: PaymentMethod[] }> {
      const response = await fetch(`${BASE_URL}/payment-methods`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ paymentMethods: PaymentMethod[] }>(response);
    },
    async getById(id: string): Promise<{ paymentMethod: PaymentMethod }> {
      const response = await fetch(`${BASE_URL}/payment-methods/${id}`, {
        method: "GET",
        credentials: "include",
      });
      return handleResponse<{ paymentMethod: PaymentMethod }>(response);
    },
  },
};

export { ApiError };
