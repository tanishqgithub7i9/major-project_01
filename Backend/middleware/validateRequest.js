/**
 * validateRequest middleware
 * Usage: router.post("/signup", validateRequest(signUpSchema), signup)
 *
 * Validates req.body against the given Zod schema.
 * On failure → returns 400 with an array of field-level errors.
 * On success → calls next() so the controller runs.
 */
export const validateRequest = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        // Format Zod errors into { field, message } pairs
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        }));

        return res.status(400).json({
            error: "Validation failed",
            details: errors,
        });
    }

    // ✅ Replace req.body with the validated + type-safe data
    req.body = result.data;
    next();
};
