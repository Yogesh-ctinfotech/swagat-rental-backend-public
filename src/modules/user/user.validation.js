import { body } from "express-validator";

export const updateProfileValidation = [
  body("first_name").optional().trim(),
  body("last_name").optional().trim(),
  body("username").optional().trim(),
  body("country_code").optional().trim(),
  body("phone_number").optional().trim(),
  body("status")
    .optional()
    .isIn(["active", "inactive", "blocked"])
    .withMessage("Invalid status"),
];
