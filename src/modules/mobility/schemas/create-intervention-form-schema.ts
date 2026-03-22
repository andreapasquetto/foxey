import { z } from "zod";
import {
  nullableStringSchema,
  positiveRequiredNumberSchema,
} from "@/common/schemas";

export const createInterventionFormSchema = z.object({
  datetime: z.date(),
  carId: z.uuid(),
  odometer: positiveRequiredNumberSchema,
  notes: nullableStringSchema,
});

export type CreateInterventionFormType = z.infer<
  typeof createInterventionFormSchema
>;
