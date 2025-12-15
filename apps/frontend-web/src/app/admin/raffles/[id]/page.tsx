"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { RaffleForm } from "@/components/admin/raffle-form";

export default function EditRafflePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [raffle, setRaffle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRaffle();
  }, [id]);

  const loadRaffle = async () => {
    try {
      // TODO: Replace with actual API call
      // const data = await api.admin.raffles.getById(id);
      // setRaffle(data.raffle);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to load raffle", error);
      router.push("/admin/raffles");
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      // TODO: Replace with actual API call
      // await api.admin.raffles.update(id, data);
      console.log("Updating raffle:", data);
      router.push("/admin/raffles");
    } catch (error) {
      console.error("Failed to update raffle", error);
      alert("Failed to update raffle");
    }
  };

  if (isLoading || !raffle) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight uppercase">
          Edit Raffle
        </h1>
        <p className="text-muted-foreground">
          Update raffle details.
        </p>
      </div>
      <RaffleForm
        type={raffle.type}
        defaultValues={raffle}
        onSubmit={handleSubmit}
        isEdit
      />
    </div>
  );
}

