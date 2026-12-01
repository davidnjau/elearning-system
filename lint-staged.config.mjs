// Reference material (reference/, docs/reference/) is extracted UI/UX
// reference kept byte-identical to the spec it came from — never linted or
// reformatted by our tooling. It also isn't a pnpm workspace member, so its
// own eslint.config.js can't resolve its devDependencies if ESLint is
// pointed at a file inside it.
const isReference = (file) => file.includes("/reference/") || file.startsWith("reference/");

export default {
  "*.{ts,tsx}": (files) => {
    const filtered = files.filter((file) => !isReference(file));
    return filtered.length ? [`eslint --fix ${filtered.join(" ")}`] : [];
  },
  "*.{ts,tsx,js,jsx,json,md,css}": (files) => {
    const filtered = files.filter((file) => !isReference(file));
    return filtered.length ? [`prettier --write ${filtered.join(" ")}`] : [];
  },
};
