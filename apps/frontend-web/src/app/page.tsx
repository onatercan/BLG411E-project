"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LoginDialog } from "@/components/auth/login-dialog";
import { UserMenu } from "@/components/auth/user-menu";
import { useAuth } from "@/contexts/auth-context";

export default function Home() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="h-[100vh] grid place-items-center bg-gradient-to-br from-gray-50 to-slate-100 dark:from-gray-900 dark:to-slate-900">
        <div className="text-gray-600 dark:text-gray-300">Loading...</div>
      </main>
    );
  }

  return (
    <main className="h-[100vh] grid place-items-center bg-gradient-to-br from-gray-50 to-slate-100 dark:from-gray-900 dark:to-slate-900">
      <div className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-gray-900 dark:text-gray-100">
            BrandBazaar
          </h1>
        </div>

        <div className="flex flex-col items-center space-y-4">
          <div className="flex justify-center space-x-4">
            {user ? (
              <UserMenu />
            ) : (
              <LoginDialog>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Login / Register
                </Button>
              </LoginDialog>
            )}
          </div>
          <Link href="/products">
            <Button variant="outline" className="bg-white dark:bg-gray-800">
              Browse All Products →
            </Button>
          </Link>
        </div>

        {user && (
          <div className="mt-6 p-6 bg-gray-100/50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Welcome back!
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              You are logged in as {user.email}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
