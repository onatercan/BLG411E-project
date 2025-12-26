# Stripe Payment Integration Roadmap

## Overview
This roadmap outlines the integration of Stripe payment processing for the checkout flow. Since this is a demonstration project, we'll use **Stripe Test Mode** exclusively, which allows us to simulate the entire payment flow without processing real transactions.

## Key Principles
- ✅ Use Stripe Test Mode (no real charges)
- ✅ Follow existing project patterns (NestJS modules, Zod schemas, TypeORM)
- ✅ Seamless integration with current order and payment method systems
- ✅ Realistic UI/UX for demonstration purposes
- ✅ Store payment intent IDs for tracking (demonstration)

---

## Phase 1: Setup & Configuration

### 1.1 Install Dependencies
```bash
cd apps/backend
pnpm add stripe
pnpm add -D @types/stripe
```

### 1.2 Environment Variables
Add to `.env`:
```env
STRIPE_SECRET_KEY=sk_test_...  # Test key from Stripe Dashboard
STRIPE_PUBLISHABLE_KEY=pk_test_...  # Test key for frontend
STRIPE_WEBHOOK_SECRET=whsec_...  # For webhook verification (optional for demo)
```

### 1.3 Stripe Configuration Module
Create `apps/backend/src/stripe/stripe.config.ts`:
- Initialize Stripe client with test key
- Export configured Stripe instance
- Add validation for environment variables

---

## Phase 2: Database Schema Updates

### 2.1 Update Order Entity
Add fields to track Stripe payment:
```typescript
// apps/backend/src/entities/order.entity.ts
@Column({ nullable: true })
stripePaymentIntentId: string | null;

@Column({ nullable: true })
stripePaymentMethodId: string | null;

@Column({ type: 'jsonb', nullable: true })
paymentMetadata: {
  stripeClientSecret?: string;
  lastPaymentAttempt?: string;
} | null;
```

### 2.2 Create Migration
```bash
pnpm db:migrate:generate -n AddStripePaymentFields
```

### 2.3 Update Shared Schema
Update `packages/shared/src/orders.ts`:
- Add optional `stripePaymentIntentId` field
- Add optional `paymentMetadata` field

---

## Phase 3: Backend Implementation

### 3.1 Create Stripe Module
Structure:
```
apps/backend/src/stripe/
├── stripe.module.ts
├── stripe.service.ts
├── stripe.controller.ts
└── stripe.config.ts
```

### 3.2 Stripe Service (`stripe.service.ts`)
Key methods:

1. **`createPaymentIntent(amount, currency, metadata)`**
   - Creates Stripe PaymentIntent in test mode
   - Returns client secret for frontend
   - Stores payment intent ID in order

2. **`confirmPaymentIntent(paymentIntentId, paymentMethodId)`**
   - Confirms payment intent (simulated - test mode)
   - Updates order status to PAID
   - Links payment method to order

3. **`retrievePaymentIntent(paymentIntentId)`**
   - Retrieves payment intent status
   - For order status verification

4. **`createPaymentMethod(cardDetails)`**
   - Creates payment method from card details
   - Returns payment method ID
   - Can be saved to user's payment methods

### 3.3 Payment Controller (`stripe.controller.ts`)
Endpoints:

1. **`POST /stripe/payment-intents`**
   - Creates payment intent for order
   - Requires: orderId, amount
   - Returns: client secret, payment intent ID

2. **`POST /stripe/payment-intents/:id/confirm`**
   - Confirms payment (test mode - always succeeds)
   - Updates order status
   - Returns: success status

3. **`GET /stripe/payment-intents/:id`**
   - Get payment intent status
   - For order verification

### 3.4 Update Orders Service
Add method:
- **`createOrder(userId, cartItems, shippingAddress, paymentMethodId)`**
  - Creates order with PENDING_PAYMENT status
  - Creates order items from cart
  - Links payment method
  - Returns order with payment intent creation capability

### 3.5 Update Orders Controller
Add endpoint:
- **`POST /orders`** - Create new order from cart
  - Validates cart items
  - Creates order
  - Creates payment intent
  - Returns order with payment client secret

---

## Phase 4: Frontend Implementation

### 4.1 Install Stripe.js
```bash
cd apps/frontend-web
pnpm add @stripe/stripe-js @stripe/react-stripe-js
```

### 4.2 Create Checkout Page
`apps/frontend-web/src/app/checkout/page.tsx`:
- Multi-step checkout flow:
  1. Review cart items
  2. Shipping address selection/entry
  3. Payment method selection/entry
  4. Payment confirmation
  5. Order confirmation

### 4.3 Stripe Elements Integration
Create `apps/frontend-web/src/components/checkout/stripe-payment-form.tsx`:
- Uses Stripe Elements for card input
- Handles payment intent creation
- Shows test card hints (for demo)
- Displays payment status

### 4.4 Update Cart Context
Add checkout method:
- **`checkout(shippingAddress, paymentMethodId)`**
  - Creates order via API
  - Returns payment intent client secret
  - Clears cart on success

### 4.5 API Client Updates
Add to `apps/frontend-web/src/lib/api.ts`:
- `api.stripe.createPaymentIntent(orderId, amount)`
- `api.stripe.confirmPayment(paymentIntentId, paymentMethodId)`
- `api.orders.create(cartItems, shippingAddress, paymentMethodId)`

---

## Phase 5: Shared Package Updates

### 5.1 Payment Schemas
Create `packages/shared/src/payments.ts`:
```typescript
// Payment Intent schemas
export const CreatePaymentIntentRequestSchema = z.object({
  orderId: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().default('usd'),
});

export const ConfirmPaymentRequestSchema = z.object({
  paymentIntentId: z.string(),
  paymentMethodId: z.string().optional(),
});

// Response schemas
export const PaymentIntentResponseSchema = z.object({
  clientSecret: z.string(),
  paymentIntentId: z.string(),
});
```

### 5.2 Update Order Schemas
Add Stripe fields to `packages/shared/src/orders.ts`:
- `stripePaymentIntentId?: string`
- `paymentMetadata?: object`

---

## Phase 6: Test Mode Configuration

### 6.1 Stripe Test Cards
Document test cards for demonstration:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- 3D Secure: `4000 0025 0000 3155`

### 6.2 Environment Validation
Add check in `stripe.config.ts`:
- Ensure test keys are used (not live keys)
- Log warning if live keys detected

### 6.3 Demo Mode Indicator
Add banner/indicator in frontend:
- "DEMO MODE - Test Payments Only"
- Shows test card hints
- Clear indication this is not real

---

## Phase 7: Order Flow Integration

### 7.1 Complete Checkout Flow
1. User clicks "Proceed to Checkout" from cart
2. Select/enter shipping address
3. Select/enter payment method
4. Create order (status: PENDING_PAYMENT)
5. Create payment intent
6. Show Stripe payment form
7. Confirm payment (test mode - always succeeds)
8. Update order status to PAID
9. Show order confirmation
10. Clear cart

### 7.2 Order Status Updates
- PENDING_PAYMENT → Created, awaiting payment
- PAID → Payment confirmed (test mode)
- PROCESSING → Admin can manually update
- SHIPPED → Admin updates
- DELIVERED → Admin updates

---

## Phase 8: Error Handling & Edge Cases

### 8.1 Payment Failures (Simulated)
- Handle declined cards (test mode)
- Show appropriate error messages
- Allow retry
- Don't create order if payment fails

### 8.2 Order Validation
- Validate cart items before order creation
- Check stock availability
- Validate shipping address
- Validate payment method

### 8.3 Payment Intent Expiration
- Handle expired payment intents
- Allow recreation of payment intent
- Update order accordingly

---

## Phase 9: Admin Enhancements

### 9.1 Order Details
Update `apps/frontend-web/src/app/admin/orders/[id]/page.tsx`:
- Display Stripe payment intent ID
- Show payment status
- Link to Stripe dashboard (test mode)

### 9.2 Payment History
- Show payment attempts
- Display payment metadata
- Track payment intent status

---

## Phase 10: Documentation & Testing

### 10.1 API Documentation
- Update Swagger docs with new endpoints
- Document test mode usage
- Include example requests/responses

### 10.2 Testing Checklist
- [ ] Create order from cart
- [ ] Create payment intent
- [ ] Confirm payment (test mode)
- [ ] Order status updates correctly
- [ ] Payment method saved
- [ ] Error handling works
- [ ] Admin can view payment info

### 10.3 Demo Script
Create demo script for presentation:
- Step-by-step checkout flow
- Show test card usage
- Demonstrate payment confirmation
- Show order status updates

---

## Implementation Order (Recommended)

1. **Week 1: Setup & Backend Core**
   - Phase 1: Setup & Configuration
   - Phase 2: Database Schema Updates
   - Phase 3.1-3.2: Stripe Module & Service

2. **Week 2: Backend Integration**
   - Phase 3.3-3.5: Controllers & Order Integration
   - Phase 5: Shared Package Updates
   - Phase 6: Test Mode Configuration

3. **Week 3: Frontend Implementation**
   - Phase 4: Frontend Checkout Flow
   - Phase 7: Order Flow Integration

4. **Week 4: Polish & Testing**
   - Phase 8: Error Handling
   - Phase 9: Admin Enhancements
   - Phase 10: Documentation & Testing

---

## Key Files to Create/Modify

### New Files:
- `apps/backend/src/stripe/stripe.module.ts`
- `apps/backend/src/stripe/stripe.service.ts`
- `apps/backend/src/stripe/stripe.controller.ts`
- `apps/backend/src/stripe/stripe.config.ts`
- `apps/frontend-web/src/app/checkout/page.tsx`
- `apps/frontend-web/src/components/checkout/stripe-payment-form.tsx`
- `packages/shared/src/payments.ts`

### Modified Files:
- `apps/backend/src/entities/order.entity.ts`
- `apps/backend/src/orders/orders.service.ts`
- `apps/backend/src/orders/orders.controller.ts`
- `apps/backend/src/app.module.ts`
- `packages/shared/src/orders.ts`
- `apps/frontend-web/src/lib/api.ts`
- `apps/frontend-web/src/contexts/cart-context.tsx`
- `apps/frontend-web/src/app/cart/page.tsx`

---

## Notes for Demonstration

1. **Always use test mode** - Never switch to live keys
2. **Test cards** - Provide test card numbers for demo
3. **Clear indicators** - Show "DEMO MODE" in UI
4. **Payment always succeeds** - In test mode, you can simulate success
5. **No real charges** - Emphasize this is for demonstration only

---

## Stripe Test Mode Benefits

- ✅ No real money transactions
- ✅ Full API functionality
- ✅ Realistic payment flow
- ✅ Test cards provided by Stripe
- ✅ Webhook testing available
- ✅ Dashboard for viewing transactions
- ✅ Perfect for school projects

---

## Next Steps

1. Create Stripe account (free)
2. Get test API keys from dashboard
3. Start with Phase 1 (Setup)
4. Follow implementation order
5. Test each phase before moving to next



