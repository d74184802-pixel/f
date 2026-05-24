import { z } from "zod";
import { MAX_BET_AMOUNT, MIN_BET_AMOUNT } from "@/src/utils/constants";

const phoneRegex = /^[6-9]\d{9}$/;
const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

export const loginSchema = z.object({
  phone: z.string().regex(phoneRegex, "Enter a valid 10 digit phone number"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long"),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
  email: z.email("Enter a valid email address"),
  phone: z.string().regex(phoneRegex, "Enter a valid 10 digit phone number"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password is too long"),
  referralCode: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      const normalized = value?.trim().toUpperCase();
      return normalized ? normalized : undefined;
    }),
});

export const betSchema = z.object({
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .min(MIN_BET_AMOUNT, `Minimum bet is ${MIN_BET_AMOUNT}`)
    .max(MAX_BET_AMOUNT, `Maximum bet is ${MAX_BET_AMOUNT}`),
});

export const moneySchema = z.object({
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .min(100, "Minimum amount is 100")
    .max(100_000, "Maximum amount is 100000"),
  methodId: z.string().min(1, "Select a payment method"),
});

export const bankDetailsSchema = z.object({
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{8,18}$/, "Enter a valid account number (8–18 digits)"),
  ifsc: z.string().trim().toUpperCase().regex(ifscRegex, "Enter a valid IFSC code"),
  upiId: z.string().trim().toLowerCase().regex(upiRegex, "Enter a valid UPI ID"),
});

export const MIN_WITHDRAWAL_AMOUNT = 499;

export const withdrawRequestSchema = z.object({
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .min(MIN_WITHDRAWAL_AMOUNT, `Minimum withdrawal is ${MIN_WITHDRAWAL_AMOUNT}`)
    .max(100_000, "Maximum withdrawal is 100000"),
  withdrawalAgentId: z.string().min(1, "Select a withdrawal agent"),
  upiId: z.string().trim().toLowerCase().regex(upiRegex, "Enter a valid UPI ID"),
  accountHolderName: z.string().trim().min(2, "Account holder name is required").max(80, "Name is too long"),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{8,18}$/, "Enter a valid account number (8–18 digits)"),
  ifscCode: z.string().trim().toUpperCase().regex(ifscRegex, "Enter a valid IFSC code"),
  bankName: z.string().trim().min(2, "Bank name is required").max(80, "Bank name is too long"),
});

/** @deprecated Use withdrawRequestSchema */
export const withdrawSchema = z.object({
  amount: z.coerce.number().min(200, "Minimum withdrawal is 200").max(100_000, "Maximum withdrawal is 100000"),
  accountNumber: z.string().min(8, "Enter a valid account number"),
  ifsc: z.string().regex(ifscRegex, "Enter a valid IFSC code"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type BetFormValues = z.infer<typeof betSchema>;
export type MoneyFormValues = z.infer<typeof moneySchema>;
export type BankDetailsFormValues = z.infer<typeof bankDetailsSchema>;
export type WithdrawRequestFormValues = z.infer<typeof withdrawRequestSchema>;
export type WithdrawFormValues = z.infer<typeof withdrawSchema>;
