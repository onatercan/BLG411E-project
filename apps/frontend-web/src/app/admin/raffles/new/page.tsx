"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { RaffleForm } from "@/components/admin/raffle-form";

export default function NewRafflePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = (searchParams.get("type") as "sneaker" | "event") || "sneaker";

  const handleSubmit = async (data: any) => {
    try {
      // TODO: Replace with actual API call
      // await api.admin.raffles.create(data);
      console.log("Creating raffle:", data);
      router.push("/admin/raffles");
    } catch (error) {
      console.error("Failed to create raffle", error);
      alert("Failed to create raffle");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight uppercase">
          Create {type === "sneaker" ? "Sneaker" : "Event"} Raffle
        </h1>
        <p className="text-muted-foreground">
          Add a new raffle to the platform.
        </p>
      </div>
      <RaffleForm type={type} onSubmit={handleSubmit} />
    </div>
  );
}

