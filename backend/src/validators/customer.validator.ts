import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().regex(/^[0-9]{10}$/),
  email: z.string().email(),
  businessName: z.string().min(2),
  gstNumber: z.string().optional(),
  customerType: z.enum([
    "RETAIL",
    "WHOLESALE",
    "DISTRIBUTOR",
  ]),
  address: z.string().min(3),
  status: z.enum([
    "LEAD",
    "ACTIVE",
    "INACTIVE",
  ]),
  followUpDate: z.string().optional(),
  notes: z.string().optional(),
});