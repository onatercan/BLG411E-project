"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { useWishlist } from "@/contexts/wishlist-context";
import Link from "next/link";
import { CalendarDays, Heart, ShoppingCart, Trophy } from "lucide-react";

export function UserMenu() {
  const { user, logout } = useAuth();
  const { totalItems } = useWishlist();

  if (!user) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center space-x-2 border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800/50"
        >
          <span>{user.email}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>User Profile</DialogTitle>
          <DialogDescription>
            Manage your account settings and preferences.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">
              Email
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {user.email}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">
              Roles
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {user.roles.join(", ")}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">
              Status
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">
              {user.status}
            </p>
          </div>
          
          {/* Quick Links */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <Link href="/wishlist" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Heart className="w-4 h-4 mr-2" />
                Wishlist
                {totalItems > 0 && (
                  <span className="ml-auto bg-blue-600 text-white px-2 py-0.5 rounded-full text-xs">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>
            <Link href="/gamification">
              <Button variant="outline" className="w-full justify-start">
                <Trophy className="w-4 h-4 mr-2" />
                Gamification Hub
              </Button>
            </Link>
            <Link href="/events">
              <Button variant="outline" className="w-full justify-start">
                <CalendarDays className="w-4 h-4 mr-2" />
                Events & Raffles
              </Button>
            </Link>
            <Link href="/products">
              <Button variant="outline" className="w-full justify-start">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Browse Products
              </Button>
            </Link>
          </div>
          
          <Button
            onClick={() => logout()}
            variant="destructive"
            className="w-full"
          >
            Logout
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
