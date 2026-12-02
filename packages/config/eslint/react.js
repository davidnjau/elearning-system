import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import globals from "globals";

import { baseConfig } from "./base.js";

export const reactConfig = [
  ...baseConfig,
  jsxA11y.flatConfigs.recommended,
  {
    plugins: {
      "react-hooks": reactHooks,
    },
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // NumericInput wraps a native <input> but isn't a native element itself,
      // so jsx-a11y can't see through it by default — tell it to treat a
      // <label> wrapping <NumericInput> the same as wrapping a real <input>.
      "jsx-a11y/label-has-associated-control": [
        "error",
        { controlComponents: ["NumericInput", "Checkbox", "Textarea"] },
      ],
    },
  },
];
