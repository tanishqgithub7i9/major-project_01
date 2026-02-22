import { z } from "zod";

// ✅ Shared password rules — same rules as backend for consistency
const passwordSchema = z
    .string()
    .min(6, "Minimum length must be 6")
    .max(20, "Maximum length must be 20 only")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[a-z]/, "Must contain a lowercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character");

// ──────────────────────────────────────────
// Signup Schema (frontend)
// ──────────────────────────────────────────
export const signUpSchema = z
    .object({
        fullname: z
            .string()
            .min(3, "Fullname must be at least 3 characters")
            .max(50, "Fullname must be less than 50 characters"),

        email: z.string().email("Invalid email address"),

        password: passwordSchema,

        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

// ──────────────────────────────────────────
// SignIn Schema (frontend)
// ──────────────────────────────────────────
export const signInSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: passwordSchema,
});
