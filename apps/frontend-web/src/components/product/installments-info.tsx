"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreditCard, Calendar, CheckCircle, Shield, Info, AlertCircle } from "lucide-react";

interface InstallmentsInfoProps {
  monthlyPayment: number;
  totalPrice: number;
}

export function InstallmentsInfo({ monthlyPayment, totalPrice }: InstallmentsInfoProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
        >
          <CreditCard className="w-4 h-4" />
          <span className="font-medium text-blue-600 dark:text-blue-400">
            📅 4 interest-free installments:
          </span>
          <span className="font-semibold">
            {formatPrice(monthlyPayment)}/month
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-blue-600" />
            Installment Payment Plan
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            Spread your payment over 4 interest-free installments
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Payment Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Your Payment Schedule
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-blue-200 dark:border-blue-700">
                <span className="text-gray-700 dark:text-gray-300">Total Amount:</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              {[1, 2, 3, 4].map((installment) => (
                <div
                  key={installment}
                  className="flex items-center justify-between py-2 bg-white/50 dark:bg-gray-800/50 rounded-lg px-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-sm">
                      {installment}
                    </span>
                    <div>
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {installment === 1 ? "First" : installment === 2 ? "Second" : installment === 3 ? "Third" : "Fourth"} Payment
                      </span>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {installment === 1 && "Due at checkout"}
                        {installment === 2 && "Due in 30 days"}
                        {installment === 3 && "Due in 60 days"}
                        {installment === 4 && "Due in 90 days"}
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {formatPrice(monthlyPayment)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Benefits */}
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Key Benefits
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-start gap-2 text-sm text-green-800 dark:text-green-200">
                <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <span><strong>0% Interest</strong> - No hidden fees or charges</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-green-800 dark:text-green-200">
                <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <span><strong>Instant Approval</strong> - Quick and easy setup</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-green-800 dark:text-green-200">
                <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <span><strong>Flexible</strong> - Pay over 90 days</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-green-800 dark:text-green-200">
                <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 dark:text-green-400 flex-shrink-0" />
                <span><strong>Secure</strong> - Bank-level encryption</span>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-3 flex items-center gap-2">
              <Info className="w-5 h-5" />
              How It Works
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-600 text-white font-bold text-xs flex-shrink-0">
                  1
                </span>
                <p className="text-sm text-purple-800 dark:text-purple-200">
                  <strong>Select Installments:</strong> Choose the 4-payment plan at checkout
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-600 text-white font-bold text-xs flex-shrink-0">
                  2
                </span>
                <p className="text-sm text-purple-800 dark:text-purple-200">
                  <strong>Pay First Installment:</strong> Your first payment is due immediately
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-600 text-white font-bold text-xs flex-shrink-0">
                  3
                </span>
                <p className="text-sm text-purple-800 dark:text-purple-200">
                  <strong>Automatic Payments:</strong> Remaining payments are auto-charged every 30 days
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-600 text-white font-bold text-xs flex-shrink-0">
                  4
                </span>
                <p className="text-sm text-purple-800 dark:text-purple-200">
                  <strong>Complete Purchase:</strong> Own your item after the 4th payment
                </p>
              </div>
            </div>
          </div>

          {/* Requirements */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-100 mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Requirements
            </h3>
            <ul className="space-y-2 text-sm text-amber-800 dark:text-amber-200">
              <li className="flex items-start gap-2">
                <span className="font-semibold">✓</span>
                <span>Valid credit or debit card</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">✓</span>
                <span>Minimum purchase of $50</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold">✓</span>
                <span>18 years or older</span>
              </li>
            </ul>
          </div>

          {/* Security & Terms */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Security & Terms
            </h3>
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Your payment information is secured with 256-bit SSL encryption. All payments are processed through 
              our secure payment gateway. By choosing this payment plan, you agree to have the remaining installments 
              automatically charged to your card every 30 days. You can cancel future payments or change your payment 
              method anytime from your account dashboard.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

