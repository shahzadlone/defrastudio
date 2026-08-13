import typescriptEslint from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";
import globals from "globals";

const testFiles = [
  "apps/**/*.test.{ts,tsx}",
  "apps/**/*.spec.{ts,tsx}",
  "packages/**/*.test.{ts,tsx}",
  "packages/**/*.spec.{ts,tsx}",
];

const typedRules = {
  ...typescriptEslint.configs["eslint-recommended"].overrides[0].rules,
  ...typescriptEslint.configs["recommended-type-checked"].rules,
  ...typescriptEslint.configs["strict-type-checked"].rules,
  ...typescriptEslint.configs["stylistic-type-checked"].rules,
  "@typescript-eslint/consistent-type-imports": [
    "error",
    {
      fixStyle: "inline-type-imports",
    },
  ],
  "@typescript-eslint/no-import-type-side-effects": "error",
  "no-constant-condition": "error",
  "no-debugger": "error",
};

/**
 * @param {string[]} files
 * @param {Record<string, "readonly" | "writable" | "off">} environmentGlobals
 * @param {string[]} [ignores]
 */
function typedConfig(files, environmentGlobals, ignores = []) {
  return {
    files,
    ignores,
    languageOptions: {
      globals: environmentGlobals,
      parser: typescriptParser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@typescript-eslint": typescriptEslint,
    },
    rules: typedRules,
  };
}

export default [
  {
    ignores: [
      "coverage/**",
      "design-lab/**",
      "dist/**",
      "node_modules/**",
      "resources/**",
      "research/**",
    ],
  },
  typedConfig(["apps/*/src/**/*.{ts,tsx}"], globals.browser, [
    "**/*.test.{ts,tsx}",
    "**/*.spec.{ts,tsx}",
  ]),
  typedConfig(["packages/*/src/**/*.{ts,tsx}"], {}, [
    "**/*.test.{ts,tsx}",
    "**/*.spec.{ts,tsx}",
  ]),
  typedConfig(testFiles, globals.node),
  typedConfig(
    ["apps/*/vite.config.ts", "apps/*/*.config.ts", "packages/*/*.config.ts"],
    globals.node,
  ),
];
