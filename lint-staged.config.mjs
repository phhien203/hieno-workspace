export default {
  // The flag makes ESLint 9 use the eslint.config closest to each file, so
  // project-level configs apply. It is the default behavior in ESLint 10.
  '*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}': [
    'eslint --flag v10_config_lookup_from_file --fix --no-warn-ignored --max-warnings=0',
    'prettier --write',
  ],
  '*.{html,css,scss,less,json,md,mdx,yml,yaml}': 'prettier --write',
  '{**/package.json,pnpm-workspace.yaml}': () => 'pnpm deps:check',
}
