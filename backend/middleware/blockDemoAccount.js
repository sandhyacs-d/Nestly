import { AppError } from "../errors/appError.js";

// DEMO_EMAILS is a comma-separated list of shared accounts
export function blockDemoAccount(req, res, next) {
    const demoEmails = (process.env.DEMO_EMAILS || "")
        .toLowerCase()
        .split(",")
        .map((email) => email.trim());

    if (demoEmails.includes(req.user.email.toLowerCase())) {
        throw new AppError("Account changes are disabled for demo accounts", 403);
    }

    next();
}