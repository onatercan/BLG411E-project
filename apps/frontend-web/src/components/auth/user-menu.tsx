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

export function UserMenu() {
  const { user, logout } = useAuth();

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
