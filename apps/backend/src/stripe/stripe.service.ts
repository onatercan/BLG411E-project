import { Injectable, BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { CONFIG } from '../config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from '../entities/order.entity';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {
    if (!CONFIG.STRIPE.secretKey) {
      throw new Error(
        'STRIPE_SECRET_KEY is required. Please add it to your .env file.',
      );
    }
    this.stripe = new Stripe(CONFIG.STRIPE.secretKey, {
      apiVersion: '2025-12-15.clover',
    });
  }

  async createPaymentIntent(
    amount: number,
    orderId: string,
    userId: string,
  ): Promise<Stripe.PaymentIntent> {
    // Convert amount to cents (Stripe uses smallest currency unit)
    const amountInCents = Math.round(amount * 100);

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      metadata: {
        orderId,
        userId,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // Update order with payment intent ID
    await this.orderRepository.update(orderId, {
      stripePaymentIntentId: paymentIntent.id,
    });

    return paymentIntent;
  }

  async confirmPaymentIntent(
    paymentIntentId: string,
  ): Promise<Stripe.PaymentIntent> {
    return this.stripe.paymentIntents.retrieve(paymentIntentId);
  }

  async handleWebhook(
    payload: Buffer,
    signature: string,
  ): Promise<{ orderId: string; status: OrderStatus } | null> {
    if (!CONFIG.STRIPE.webhookSecret) {
      // In development, you might want to skip webhook verification
      // In production, always require webhook secret
      if (process.env.NODE_ENV === 'production') {
        throw new BadRequestException('Webhook secret not configured');
      }
      // For development, you can parse the event without verification
      // but this is NOT recommended for production
      const event = JSON.parse(payload.toString()) as Stripe.Event;
      return this.processWebhookEvent(event);
    }

    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        CONFIG.STRIPE.webhookSecret,
      );
    } catch (err) {
      throw new BadRequestException(
        `Webhook signature verification failed: ${err.message}`,
      );
    }

    return this.processWebhookEvent(event);
  }

  private async processWebhookEvent(
    event: Stripe.Event,
  ): Promise<{ orderId: string; status: OrderStatus } | null> {

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        await this.orderRepository.update(orderId, {
          status: OrderStatus.PAID,
        });

        return { orderId, status: OrderStatus.PAID };
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        await this.orderRepository.update(orderId, {
          status: OrderStatus.CANCELLED,
        });

        return { orderId, status: OrderStatus.CANCELLED };
      }
    }

    return null;
  }
}

