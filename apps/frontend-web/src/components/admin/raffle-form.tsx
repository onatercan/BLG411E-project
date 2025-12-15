"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const raffleSchema = z.object({
  type: z.enum(["sneaker", "event"]),
  name: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.string().url(),
  entryPrice: z.number().positive(),
  xpReward: z.number().int().min(0),
  requiredLevel: z.enum(["Hobbyist", "Enthusiast", "Sneakerhead"]),
  releaseDate: z.string().optional(),
  eventDate: z.string().optional(),
  location: z.string().optional(),
  capacity: z.number().int().min(0).optional(),
  status: z.enum(["active", "upcoming", "ended"]).optional(),
});

type RaffleFormValues = z.infer<typeof raffleSchema>;

interface RaffleFormProps {
  defaultValues?: Partial<RaffleFormValues>;
  onSubmit: (data: RaffleFormValues) => Promise<void>;
  isLoading?: boolean;
  isEdit?: boolean;
  type: "sneaker" | "event";
}

export function RaffleForm({
  defaultValues,
  onSubmit,
  isLoading,
  isEdit,
  type,
}: RaffleFormProps) {
  const form = useForm<RaffleFormValues>({
    resolver: zodResolver(raffleSchema),
    defaultValues: defaultValues || {
      type,
      name: "",
      description: "",
      imageUrl: "",
      entryPrice: 0,
      xpReward: 0,
      requiredLevel: "Hobbyist",
      status: "active",
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">
            {type === "sneaker" ? "Sneaker Name" : "Event Title"}
          </Label>
          <Input id="name" {...form.register("name")} />
          {form.formState.errors.name && (
            <p className="text-sm text-destructive">
              {form.formState.errors.name.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="imageUrl">Image URL</Label>
          <Input id="imageUrl" {...form.register("imageUrl")} />
          {form.formState.errors.imageUrl && (
            <p className="text-sm text-destructive">
              {form.formState.errors.imageUrl.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="entryPrice">Entry Price ($)</Label>
          <Input
            id="entryPrice"
            type="number"
            step="0.01"
            {...form.register("entryPrice", { valueAsNumber: true })}
          />
          {form.formState.errors.entryPrice && (
            <p className="text-sm text-destructive">
              {form.formState.errors.entryPrice.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="xpReward">XP Reward</Label>
          <Input
            id="xpReward"
            type="number"
            {...form.register("xpReward", { valueAsNumber: true })}
          />
          {form.formState.errors.xpReward && (
            <p className="text-sm text-destructive">
              {form.formState.errors.xpReward.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="requiredLevel">Required Level</Label>
          <select
            id="requiredLevel"
            {...form.register("requiredLevel")}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors"
          >
            <option value="Hobbyist">Hobbyist</option>
            <option value="Enthusiast">Enthusiast</option>
            <option value="Sneakerhead">Sneakerhead</option>
          </select>
        </div>

        {type === "sneaker" ? (
          <div className="space-y-2">
            <Label htmlFor="releaseDate">Release Date</Label>
            <Input
              id="releaseDate"
              type="datetime-local"
              {...form.register("releaseDate")}
            />
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="eventDate">Event Date</Label>
              <Input
                id="eventDate"
                type="datetime-local"
                {...form.register("eventDate")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" {...form.register("location")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                {...form.register("capacity", { valueAsNumber: true })}
              />
            </div>
          </>
        )}

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            {...form.register("status")}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors"
          >
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="ended">Ended</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          {...form.register("description")}
          className="min-h-[100px]"
        />
        {form.formState.errors.description && (
          <p className="text-sm text-destructive">
            {form.formState.errors.description.message as string}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full md:w-auto rounded-none uppercase font-bold"
        disabled={isLoading}
      >
        {isLoading ? "Saving..." : isEdit ? "Update Raffle" : "Create Raffle"}
      </Button>
    </form>
  );
}

