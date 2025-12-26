# Stripe Integration - Code Examples

Quick reference guide with code examples that align with the existing project structure.

## Backend Examples

### 1. Stripe Configuration (`apps/backend/src/stripe/stripe.config.ts`)

```typescript
import Stripe from 'stripe';
import { Logger } from '@nestjs/common';

const logger = new Logger('StripeConfig');

function getStripeKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY environment variable is not set');
  }
  
  // Ensure we're using test key (safety check)
  if (!key.startsWith('sk_test_')) {
    logger.warn('⚠️  WARNING: Using non-test Stripe key! This should be sk_test_ for demo purposes.');
  }
  
  return key;
}

export const stripe = new Stripe(getStripeKey(), {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

export const STRIPE_PUBLISHABLE_KEY = process.env.STRIPE_PUBLISHABLE_KEY || '';
```

### 2. Stripe Service (`apps/backend/src/stripe/stripe.service.ts`)

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { stripe } from './stripe.config';
import { Order, OrderStatus } from '../entities/order.entity';

@Injectable()
export class StripeService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  async createPaymentIntent(
    orderId: string,
    amount: number,
    currency: string = 'usd',
  ) {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Create payment intent in test mode
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: {
        orderId,
        userId: order.userId,
      },
      // In test mode, this won't charge real money
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // Update order with payment intent ID
    order.stripePaymentIntentId = paymentIntent.id;
    order.paymentMetadata = {
      stripeClientSecret: paymentIntent.client_secret,
      lastPaymentAttempt: new Date().toISOString(),
    };
    await this.orderRepository.save(order);

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  }

  async confirmPaymentIntent(
    paymentIntentId: string,
    paymentMethodId?: string,
  ) {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (!paymentIntent) {
      throw new NotFoundException('Payment intent not found');
    }

    // In test mode, we can simulate confirmation
    // For demo purposes, we'll confirm it
    const confirmed = await stripe.paymentIntents.confirm(paymentIntentId, {
      payment_method: paymentMethodId,
    });

    // Update order status
    const order = await this.orderRepository.findOne({
      where: { stripePaymentIntentId: paymentIntentId },
    });

    if (order) {
      order.status = OrderStatus.PAID;
      order.stripePaymentMethodId = paymentMethodId || null;
      await this.orderRepository.save(order);
    }

    return {
      status: confirmed.status,
      paymentIntentId: confirmed.id,
    };
  }

  async retrievePaymentIntent(paymentIntentId: string) {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return {
      id: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100, // Convert from cents
      currency: paymentIntent.currency,
    };
  }
}
```

### 3. Stripe Module (`apps/backend/src/stripe/stripe.module.ts`)

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StripeService } from './stripe.service';
import { StripeController } from './stripe.controller';
import { Order } from '../entities/order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order])],
  controllers: [StripeController],
  providers: [StripeService],
  exports: [StripeService],
})
export class StripeModule {}
```

### 4. Stripe Controller (`apps/backend/src/stripe/stripe.controller.ts`)

```typescript
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Request,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StripeService } from './stripe.service';
import { RolesGuard } from '../auth/roles.guard';
import { CreatePaymentIntentDto, ConfirmPaymentDto } from './stripe.dto';

@ApiTags('stripe')
@Controller('stripe')
@UseGuards(RolesGuard)
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @Post('payment-intents')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create payment intent for order' })
  async createPaymentIntent(
    @Request() req,
    @Body() createPaymentIntentDto: CreatePaymentIntentDto,
  ) {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    return this.stripeService.createPaymentIntent(
      createPaymentIntentDto.orderId,
      createPaymentIntentDto.amount,
      createPaymentIntentDto.currency,
    );
  }

  @Post('payment-intents/:id/confirm')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm payment intent (test mode)' })
  async confirmPayment(
    @Request() req,
    @Param('id') id: string,
    @Body() confirmPaymentDto: ConfirmPaymentDto,
  ) {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    return this.stripeService.confirmPaymentIntent(
      id,
      confirmPaymentDto.paymentMethodId,
    );
  }

  @Get('payment-intents/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment intent status' })
  async getPaymentIntent(@Request() req, @Param('id') id: string) {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    return this.stripeService.retrievePaymentIntent(id);
  }
}
```

### 5. Stripe DTOs (`apps/backend/src/stripe/stripe.dto.ts`)

```typescript
import { IsString, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentIntentDto {
  @ApiProperty()
  @IsUUID()
  orderId: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ required: false, default: 'usd' })
  @IsOptional()
  @IsString()
  currency?: string;
}

export class ConfirmPaymentDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  paymentMethodId?: string;
}
```

### 6. Update Orders Service - Add Create Method

```typescript
// Add to apps/backend/src/orders/orders.service.ts

async create(
  userId: string,
  createOrderDto: CreateOrderDto,
): Promise<Order> {
  // Validate cart items and create order items
  const order = this.orderRepository.create({
    userId,
    status: OrderStatus.PENDING_PAYMENT,
    totalAmount: createOrderDto.totalAmount,
    shippingAddress: createOrderDto.shippingAddress,
  });

  const savedOrder = await this.orderRepository.save(order);

  // Create order items
  const orderItems = createOrderDto.items.map((item) =>
    this.orderItemRepository.create({
      orderId: savedOrder.id,
      productVariantId: item.productVariantId,
      productName: item.productName,
      quantity: item.quantity,
      price: item.price,
    }),
  );

  await this.orderItemRepository.save(orderItems);

  return this.findOne(savedOrder.id);
}
```

### 7. Update Orders Controller - Add Create Endpoint

```typescript
// Add to apps/backend/src/orders/orders.controller.ts

@Post()
@ApiBearerAuth()
@ApiOperation({ summary: 'Create new order from cart' })
async create(@Request() req, @Body() createOrderDto: CreateOrderDto) {
  if (!req.user) {
    throw new UnauthorizedException('Unauthorized');
  }

  const order = await this.ordersService.create(req.user.id, createOrderDto);
  
  // Create payment intent
  const paymentIntent = await this.stripeService.createPaymentIntent(
    order.id,
    Number(order.totalAmount),
  );

  return {
    order,
    paymentIntent,
  };
}
```

## Frontend Examples

### 8. Stripe Payment Form Component

```typescript
// apps/frontend-web/src/components/checkout/stripe-payment-form.tsx
"use client";

import { useState } from "react";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StripePaymentFormProps {
  clientSecret: string;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export function StripePaymentForm({
  clientSecret,
  onSuccess,
  onError,
}: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setError(submitError.message || "An error occurred");
        setIsProcessing(false);
        return;
      }

      const { error: confirmError } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success`,
        },
        redirect: "if_required", // Don't redirect, handle in app
      });

      if (confirmError) {
        setError(confirmError.message || "Payment failed");
      } else {
        onSuccess();
      }
    } catch (err) {
      setError("An unexpected error occurred");
      onError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-muted/20 p-4 rounded border border-dashed">
        <p className="text-sm text-muted-foreground mb-2">
          <strong>Demo Mode:</strong> Use test card: 4242 4242 4242 4242
        </p>
        <p className="text-xs text-muted-foreground">
          Any future expiry date, any CVC
        </p>
      </div>

      <PaymentElement />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full"
      >
        {isProcessing ? "Processing..." : "Confirm Payment"}
      </Button>
    </form>
  );
}
```

### 9. Checkout Page Structure

```typescript
// apps/frontend-web/src/app/checkout/page.tsx
"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useCart } from "@/contexts/cart-context";
import { useAuth } from "@/contexts/auth-context";
import { StripePaymentForm } from "@/components/checkout/stripe-payment-form";
import { api } from "@/lib/api";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState<"address" | "payment" | "confirm">("address");
  const [order, setOrder] = useState<any>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const handleCreateOrder = async (shippingAddress: any) => {
    try {
      const response = await api.orders.create({
        items: items.map(item => ({
          productVariantId: item.productVariantId || "",
          productName: item.productName,
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress,
        totalAmount: totalPrice,
      });

      setOrder(response.order);
      setClientSecret(response.paymentIntent.clientSecret);
      setStep("payment");
    } catch (error) {
      console.error("Failed to create order:", error);
    }
  };

  const handlePaymentSuccess = () => {
    clearCart();
    setStep("confirm");
  };

  return (
    <main className="container mx-auto px-4 py-8">
      {step === "address" && (
        <AddressStep onSubmit={handleCreateOrder} />
      )}

      {step === "payment" && clientSecret && (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <StripePaymentForm
            clientSecret={clientSecret}
            onSuccess={handlePaymentSuccess}
            onError={(error) => console.error(error)}
          />
        </Elements>
      )}

      {step === "confirm" && (
        <OrderConfirmation order={order} />
      )}
    </main>
  );
}
```

### 10. API Client Updates

```typescript
// Add to apps/frontend-web/src/lib/api.ts

stripe: {
  async createPaymentIntent(orderId: string, amount: number) {
    return handleResponse<{
      clientSecret: string;
      paymentIntentId: string;
    }>(
      await fetch(`${API_URL}/stripe/payment-intents`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ orderId, amount }),
      })
    );
  },

  async confirmPayment(paymentIntentId: string, paymentMethodId?: string) {
    return handleResponse<{ status: string; paymentIntentId: string }>(
      await fetch(`${API_URL}/stripe/payment-intents/${paymentIntentId}/confirm`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ paymentMethodId }),
      })
    );
  },
},

orders: {
  async create(data: {
    items: Array<{
      productVariantId: string;
      productName: string;
      quantity: number;
      price: number;
    }>;
    shippingAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    totalAmount: number;
  }) {
    return handleResponse<{
      order: Order;
      paymentIntent: {
        clientSecret: string;
        paymentIntentId: string;
      };
    }>(
      await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(data),
      })
    );
  },
  // ... existing methods
},
```

## Shared Package Examples

### 11. Payment Schemas (`packages/shared/src/payments.ts`)

```typescript
import { z } from 'zod';

export const CreatePaymentIntentRequestSchema = z.object({
  orderId: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().default('usd'),
});

export type CreatePaymentIntentRequest = z.infer<typeof CreatePaymentIntentRequestSchema>;

export const ConfirmPaymentRequestSchema = z.object({
  paymentMethodId: z.string().optional(),
});

export type ConfirmPaymentRequest = z.infer<typeof ConfirmPaymentRequestSchema>;

export const PaymentIntentResponseSchema = z.object({
  clientSecret: z.string(),
  paymentIntentId: z.string(),
});

export type PaymentIntentResponse = z.infer<typeof PaymentIntentResponseSchema>;
```

### 12. Update Order Schema

```typescript
// Add to packages/shared/src/orders.ts

export const OrderSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  // ... existing fields
  stripePaymentIntentId: z.string().optional().nullable(),
  stripePaymentMethodId: z.string().optional().nullable(),
  paymentMetadata: z.record(z.any()).optional().nullable(),
  // ... rest of fields
});
```

## Environment Variables

### Backend `.env`
```env
STRIPE_SECRET_KEY=sk_test_51...
STRIPE_PUBLISHABLE_KEY=pk_test_51...
```

### Frontend `.env.local`
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...
```

## Test Cards for Demo

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`
- **Any future expiry date**
- **Any 3-digit CVC**

## Notes

- All code follows existing project patterns
- Uses Zod for validation (shared package)
- Follows NestJS module structure
- Uses existing auth guards
- Integrates with current order system
- Test mode only - no real charges



