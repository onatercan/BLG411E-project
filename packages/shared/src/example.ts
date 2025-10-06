import { z } from "zod";

// Example schema shared between backend and frontend
export const ExampleSchema = z.object({
  name: z.string().min(1),
  age: z.coerce.number().min(0).max(200),
});
