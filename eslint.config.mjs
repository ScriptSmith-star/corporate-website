import { dirname } from "path"; import { fileURLToPath } from "url"; import { FlatCompat } from "@eslint/eslintrc";
const __filename = fileURLToPath(import.meta.url); const __dirname = dirname(__filename);
const compat = new FlatCompat({ baseDirectory: __dirname });
export default [...compat.extends("next/core-web-vitals", "next/typescript"), {
  rules: {
    // Drizzle dynamic-table admin code intentionally uses pragmatic any at boundaries;
    // runtime validation is via zod/server actions. Keep other Next/TS rules enforced.
    "@typescript-eslint/no-explicit-any": "off",
    "@typescript-eslint/no-unused-vars": "warn",
    "@next/next/no-img-element": "off"
  }
}];
