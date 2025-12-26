"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LoginDialog } from "@/components/auth/login-dialog";
import { AddressSelector } from "@/components/checkout/address-selector";
import { PaymentSelector } from "@/components/checkout/payment-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";
import { useCreateOrder } from "@/hooks/use-order";
import { api } from "@/lib/api";
import { StripeProvider } from "@/components/stripe/stripe-provider";
import { CardInput } from "@/components/stripe/card-input";

export default function CheckoutPage() {
  const { items, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [addressId, setAddressId] = useState<string | null>(null);
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [paymentIntentClientSecret, setPaymentIntentClientSecret] =
    useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const addressesQuery = useQuery({
    queryKey: ["addresses"],
    queryFn: () => api.addresses.getAll(),
  });
  const paymentMethodsQuery = useQuery({
    queryKey: ["payment-methods"],
    queryFn: () => api.paymentMethods.getAll(),
  });

  useEffect(() => {
    if (items.length === 0) {
      router.replace("/cart");
    }
  }, [items.length, router]);

  const { mutateAsync: createOrder, isLoading: isPlacingOrder } =
    useCreateOrder();

  const totals = useMemo(() => {
    const subtotal = totalPrice;
    const shipping = subtotal > 0 ? 10 : 0;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;
    return { subtotal, shipping, tax, total };
  }, [totalPrice]);

  const handlePlaceOrder = async () => {
    if (!user) {
      setShowLoginDialog(true);
      return;
    }
    const selectedAddress = addressesQuery.data?.addresses.find(
      (addr) => addr.id === addressId
    );
    if (!selectedAddress) {
      alert("Please select a shipping address");
      return;
    }
    try {
      // First create the order
      const order = await createOrder({
        shippingAddress: {
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          zipCode: selectedAddress.zipCode,
          country: selectedAddress.country,
        },
        items: items.map((item) => ({
          productVariantId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
        })),
        totalAmount: totals.total,
      });

      setOrderId(order.id);

      // Then create payment intent
      const response = await api.stripe.createPaymentIntent({
        orderId: order.id,
        amount: totals.total,
      });

      setPaymentIntentClientSecret(response.clientSecret);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to place order";
      alert(message);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    clearCart();
    router.push(`/orders/${orderId}`);
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 uppercase tracking-wider">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <AddressSelector value={addressId} onChange={setAddressId} />
            {!paymentIntentClientSecret && (
              <PaymentSelector
                value={paymentMethodId}
                onChange={setPaymentMethodId}
              />
            )}
            {paymentIntentClientSecret && (
              <Card className="rounded-none">
                <CardHeader>
                  <CardTitle className="text-xl uppercase tracking-wider">
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <StripeProvider clientSecret={paymentIntentClientSecret}>
                    <CardInput
                      onSuccess={handlePaymentSuccess}
                      onError={(error) => alert(error)}
                      isLoading={isPlacingOrder}
                    />
                  </StripeProvider>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="rounded-none sticky top-24">
              <CardHeader>
                <CardTitle className="text-xl uppercase tracking-wider">
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {totals.shipping > 0
                        ? `$${totals.shipping.toFixed(2)}`
                        : "Free"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>${totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-lg font-semibold">
                    <span className="uppercase tracking-wider">Total</span>
                    <span>${totals.total.toFixed(2)}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-muted-foreground">
                        {item.productName} × {item.quantity}
                      </span>
                      <span>
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {!paymentIntentClientSecret && (
                  <Button
                    className="w-full rounded-none uppercase tracking-widest h-12 mt-4"
                    disabled={
                      isPlacingOrder ||
                      items.length === 0 ||
                      !addressId ||
                      addressesQuery.isLoading ||
                      paymentMethodsQuery.isLoading
                    }
                    onClick={handlePlaceOrder}
                  >
                    {isPlacingOrder ? "Placing order..." : "Place Order"}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
    </main>
  );
}

