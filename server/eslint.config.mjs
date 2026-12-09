import js from "@eslint/js";
import tseslint from "typescript-eslint";

// The server's lint (audit PST-015): the same TypeScript rules the web side has, run by scripts/check.sh on the server
// files changed since the last commit, as the web's are.
export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      // a name that starts with "_" is left unused on purpose, as on the web side
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", destructuredArrayIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" }],
    },
  },
  // (real documents carry no-break spaces, narrow ones and a byte-order mark: the reader's patterns match them on purpose)
  { rules: { "no-irregular-whitespace": ["error", { skipStrings: true, skipRegExps: true, skipTemplates: true }] } },
  // (a test's stub stands in for a parsed payload or a driver, typed no further than the test needs)
  { files: ["test/**"], rules: { "@typescript-eslint/no-explicit-any": "off" } },
  { ignores: ["dist/**", "node_modules/**", "**/*.cjs", "**/*.mjs"] },
);
