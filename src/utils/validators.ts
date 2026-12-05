import { z } from "zod";
import { MAX_BET_AMOUNT, MIN_BET_AMOUNT } from "@/src/utils/constants";

const phoneRegex = /^[6-9]\d{9}$/;
const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

export const passwordRequirements = [
  { label: "8–128 characters", test: (value: string) => value.length >= 8 && value.length <= 128 },
  { label: "Starts with an uppercase letter", test: (value: string) => /^[A-Z]/.test(value) },
  { label: "Contains a lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "Contains a number", test: (value: string) => /[0-9]/.test(value) },
  { label: "Contains a special character", test: (value: string) => /[^A-Za-z0-9\s]/.test(value) },
];

export const passwordSchema = z.string().superRefine((value, context) => {
  for (const rule of passwordRequirements) {
    if (!rule.test(value)) context.addIssue({ code: "custom", message: rule.label });
  }
});

const mobileSchema = z.string().regex(phoneRegex, "Enter 10 digits starting with 6–9");

export function filterMobileInput(input: HTMLInputElement) {
  input.value = input.value.replace(/\D/g, "").slice(0, 10);
}

export const loginSchema = z.object({
  phone: mobileSchema,
  password: passwordSchema,
});

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  phone: mobileSchema,
  password: passwordSchema,
  referralCode: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      const normalized = value?.trim().toUpperCase();
      return normalized ? normalized : undefined;
    }),
});

export const signupFormSchema = signupSchema
  .extend({ confirmPassword: z.string().min(1, "Confirm your password") })
  .refine(values => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type SignupFormInput = z.input<typeof signupFormSchema>;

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

export const addMoneyRequestSchema = z.object({
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .min(100, "Minimum amount is 100")
    .max(100_000, "Maximum amount is 100000"),
  agentId: z.string().min(1, "Select an agent"),
  transactionId: z
    .string()
    .trim()
    .min(6, "Enter a valid UTR / transaction ID")
    .max(80, "Transaction ID is too long"),
  screenshotUrl: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export const agentUpiSchema = z.object({
  upiId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(upiRegex, "Enter a valid UPI ID"),
});

export const adminCreateAgentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  phone: z.string().regex(phoneRegex, "Enter a valid 10 digit phone number"),
  upiId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(upiRegex, "Enter a valid UPI ID"),
  currentBalance: z.coerce
    .number()
    .finite("Enter a valid balance")
    .min(0, "Balance cannot be negative"),
  isActive: z.boolean(),
});

export const bankDetailsSchema = z.object({
  accountNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\d{8,18}$/.test(value),
      "Enter a valid account number (8–18 digits)",
    ),
  ifsc: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || ifscRegex.test(value.toUpperCase()),
      "Enter a valid IFSC code",
    )
    .transform((value) => value.toUpperCase()),
  upiId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(upiRegex, "Enter a valid UPI ID"),
});

export const MIN_WITHDRAWAL_AMOUNT = 499;
export const MAX_WITHDRAWAL_AMOUNT = 100_000;

export const withdrawRequestSchema = z.object({
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .min(
      MIN_WITHDRAWAL_AMOUNT,
      `Minimum withdrawal is ${MIN_WITHDRAWAL_AMOUNT}`,
    )
    .max(MAX_WITHDRAWAL_AMOUNT, `Maximum withdrawal is ${MAX_WITHDRAWAL_AMOUNT}`),
  withdrawalAgentId: z.string().min(1, "Select a withdrawal agent"),
  upiId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(upiRegex, "Enter a valid UPI ID"),
  accountHolderName: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (value.length >= 2 && value.length <= 80),
      "Enter a valid account holder name",
    ),
  accountNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\d{8,18}$/.test(value),
      "Enter a valid account number (8–18 digits)",
    ),
  ifscCode: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || ifscRegex.test(value.toUpperCase()),
      "Enter a valid IFSC code",
    )
    .transform((value) => value.toUpperCase()),
  bankName: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (value.length >= 2 && value.length <= 80),
      "Enter a valid bank name",
    ),
});

/** @deprecated Use withdrawRequestSchema */
export const withdrawSchema = z.object({
  amount: z.coerce
    .number()
    .min(200, "Minimum withdrawal is 200")
    .max(MAX_WITHDRAWAL_AMOUNT, `Maximum withdrawal is ${MAX_WITHDRAWAL_AMOUNT}`),
  accountNumber: z.string().min(8, "Enter a valid account number"),
  ifsc: z.string().regex(ifscRegex, "Enter a valid IFSC code"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type BetFormValues = z.infer<typeof betSchema>;
export type MoneyFormValues = z.infer<typeof moneySchema>;
export type AddMoneyRequestFormValues = z.infer<typeof addMoneyRequestSchema>;
export type AgentUpiFormValues = z.infer<typeof agentUpiSchema>;
export type AdminCreateAgentFormValues = z.infer<typeof adminCreateAgentSchema>;
export type BankDetailsFormValues = z.infer<typeof bankDetailsSchema>;
export type WithdrawRequestFormValues = z.infer<typeof withdrawRequestSchema>;
export type WithdrawFormValues = z.infer<typeof withdrawSchema>;
