import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

const NO_INLINE_STYLE = {
  selector: "JSXAttribute[name.name='style']",
  message: "No inline styles: the look lives in the CSS files. Use design tokens and classes; dynamic geometry goes in SVG attributes.",
};

// Site text lives in src/text, so a second language is one more file.
const TEXT = "Site text goes in src/text, not in a component.";
const WORDS = "[value=/[A-Za-zÀ-ÿ]/]";
const NO_TEXT = [
  `JSXText${WORDS}`,
  `JSXElement > JSXExpressionContainer > Literal${WORDS}`,
  `JSXElement > JSXExpressionContainer > :matches(ConditionalExpression, LogicalExpression) > Literal${WORDS}`,
  `JSXElement > JSXExpressionContainer TemplateElement[value.raw=/[A-Za-zÀ-ÿ]/]`,
  `JSXAttribute[name.name=/^(aria-label|aria-description|title|alt|placeholder)$/] Literal${WORDS}`,
  `JSXAttribute[name.name=/^(aria-label|aria-description|title|alt|placeholder)$/] TemplateElement[value.raw=/[A-Za-zÀ-ÿ]/]`,
].map((selector) => ({ selector, message: TEXT }));

// scripts/every-test-ran.mjs is the net under this one: it sees what no rule on the source can.
const NO_SKIP = {
  selector: "MemberExpression[property.name=/^(only|skip|skipIf|runIf|todo|fails)$/]:has(Identifier[name=/^(it|test|describe|suite)$/])",
  message: "Every test runs in the gate: fix it or delete it.",
};

export default tseslint.config(
  { ignores: ["dist", "node_modules"] },
  // A comment cannot switch a rule off: it warns, and `--max-warnings 0` makes the warning a failure.
  { linterOptions: { noInlineConfig: true } },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-restricted-syntax": ["error", NO_INLINE_STYLE, ...NO_TEXT],
      // A test that lives in a file that is not a test file never runs.
      "no-restricted-imports": ["error", { paths: [{ name: "vitest", message: "Import vitest only in a *.test.* or *.spec.* file: the gate runs no other." }] }],
    },
  },
  {
    files: ["**/*.{test,spec}.{ts,tsx}"],
    rules: { "no-restricted-syntax": ["error", NO_INLINE_STYLE, NO_SKIP], "no-restricted-imports": "off" },
  },
  {
    files: ["scripts/**/*.mjs"],
    extends: [js.configs.recommended],
    languageOptions: { globals: { process: "readonly", console: "readonly", URL: "readonly", fetch: "readonly", AbortSignal: "readonly", document: "readonly" } },
  },
);
