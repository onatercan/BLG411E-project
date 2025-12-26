# Stripe Integration - Quick Start Guide

## Overview
This guide provides a quick start for integrating Stripe payments into the checkout flow. The integration uses **Stripe Test Mode** exclusively, making it perfect for demonstration purposes without processing real transactions.

## Why Stripe Test Mode?
- ✅ No real money transactions
- ✅ Full API functionality
- ✅ Realistic payment flow
- ✅ Perfect for school projects
- ✅ Test cards provided by Stripe

## Prerequisites

1. **Stripe Account** (Free)
   - Sign up at https://stripe.com
   - Get test API keys from Dashboard → Developers → API keys

2. **Test Keys**
   - Secret key: `sk_test_...` (backend)
   - Publishable key: `pk_test_...` (frontend)

## Quick Setup (5 Steps)

### Step 1: Install Dependencies

```bash
# Backend
cd apps/backend
pnpm add stripe
pnpm add -D @types/stripe

# Frontend
cd apps/frontend-web
pnpm add @stripe/stripe-js @stripe/react-stripe-js
```

### Step 2: Add Environment Variables

**Backend** (`apps/backend/.env`):
```env
STRIPE_SECRET_KEY=sk_test_51...
STRIPE_PUBLISHABLE_KEY=pk_test_51...
```

**Frontend** (`apps/frontend-web/.env.local`):
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...
```

### Step 3: Create Stripe Module

Follow the structure in `docs/stripe-integration-examples.md`:
- `apps/backend/src/stripe/stripe.config.ts`
- `apps/backend/src/stripe/stripe.service.ts`
- `apps/backend/src/stripe/stripe.controller.ts`
- `apps/backend/src/stripe/stripe.module.ts`
- `apps/backend/src/stripe/stripe.dto.ts`

### Step 4: Update Database

Add Stripe fields to Order entity:
```typescript
@Column({ nullable: true })
stripePaymentIntentId: string | null;

@Column({ nullable: true })
stripePaymentMethodId: string | null;
```

Create migration:
```bash
cd apps/backend
pnpm db:migrate:generate -n AddStripePaymentFields
pnpm db:migrate:run
```

### Step 5: Register Module

Add to `apps/backend/src/app.module.ts`:
```typescript
imports: [
  // ... existing imports
  StripeModule,
],
```

## Implementation Checklist

### Backend
- [ ] Install Stripe package
- [ ] Create Stripe configuration
- [ ] Create Stripe service
- [ ] Create Stripe controller
- [ ] Create Stripe module
- [ ] Update Order entity
- [ ] Create migration
- [ ] Add create order endpoint
- [ ] Update OrdersService
- [ ] Update OrdersController
- [ ] Register StripeModule

### Frontend
- [ ] Install Stripe packages
- [ ] Create checkout page
- [ ] Create Stripe payment form component
- [ ] Update API client
- [ ] Update cart context
- [ ] Add Stripe provider

### Shared Package
- [ ] Create payment schemas
- [ ] Update order schemas

## Test Cards

Use these test cards for demonstration:

| Card Number | Result |
|------------|--------|
| `4242 4242 4242 4242` | Success |
| `4000 0000 0000 0002` | Decline |
| `4000 0025 0000 3155` | 3D Secure |

- **Expiry**: Any future date
- **CVC**: Any 3 digits
- **ZIP**: Any 5 digits

## Flow Overview

```
1. User clicks "Proceed to Checkout"
   ↓
2. Select/Enter shipping address
   ↓
3. Create order (PENDING_PAYMENT status)
   ↓
4. Create Stripe payment intent
   ↓
5. Show Stripe payment form
   ↓
6. User enters test card details
   ↓
7. Confirm payment (test mode - always succeeds)
   ↓
8. Update order status to PAID
   ↓
9. Show order confirmation
   ↓
10. Clear cart
```

## Key Files Reference

### Backend
- `apps/backend/src/stripe/` - Stripe module
- `apps/backend/src/orders/orders.service.ts` - Add create method
- `apps/backend/src/orders/orders.controller.ts` - Add POST endpoint
- `apps/backend/src/entities/order.entity.ts` - Add Stripe fields

### Frontend
- `apps/frontend-web/src/app/checkout/page.tsx` - Checkout page
- `apps/frontend-web/src/components/checkout/stripe-payment-form.tsx` - Payment form
- `apps/frontend-web/src/lib/api.ts` - Add Stripe API methods
- `apps/frontend-web/src/contexts/cart-context.tsx` - Add checkout method

### Shared
- `packages/shared/src/payments.ts` - Payment schemas
- `packages/shared/src/orders.ts` - Update order schema

## Common Issues

### Issue: "Stripe key not found"
**Solution**: Check environment variables are set correctly

### Issue: "Payment intent not found"
**Solution**: Ensure payment intent is created before confirmation

### Issue: "CORS error"
**Solution**: Check backend CORS configuration includes frontend URL

### Issue: "Test card declined"
**Solution**: Use `4242 4242 4242 4242` for guaranteed success

## Demo Tips

1. **Show Test Mode Indicator**
   - Add banner: "DEMO MODE - Test Payments Only"
   - Display test card hints

2. **Use Test Cards**
   - Provide test card numbers to audience
   - Explain these are Stripe test cards

3. **Show Payment Flow**
   - Walk through complete checkout
   - Show order status updates
   - Display payment intent in admin

4. **Emphasize Safety**
   - No real money transactions
   - Test mode only
   - Perfect for demonstrations

## Next Steps

1. Read `docs/stripe-integration-roadmap.md` for detailed plan
2. Review `docs/stripe-integration-examples.md` for code examples
3. Start with Phase 1 (Setup & Configuration)
4. Follow implementation order in roadmap
5. Test each phase before moving forward

## Resources

- [Stripe Test Mode Docs](https://stripe.com/docs/testing)
- [Stripe Test Cards](https://stripe.com/docs/testing#cards)
- [Stripe React Elements](https://stripe.com/docs/stripe-js/react)
- [Stripe API Reference](https://stripe.com/docs/api)

## Support

For questions or issues:
1. Check Stripe Dashboard for payment intent status
2. Review backend logs for errors
3. Verify environment variables
4. Check network requests in browser dev tools

---

**Remember**: Always use test mode keys (`sk_test_` and `pk_test_`) for this project!



