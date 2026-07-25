// eslint.config.mjs

import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier/flat';

export default tseslint.config(
  {
    // `examples/` holds standalone apps with their own package.json and tsconfig:
    // they are built on their own, not by this workspace.
    ignores: ['dist/**', 'coverage/**', '.angular/**', 'out-tsc/**', 'examples/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    processor: angular.processInlineTemplates,
    rules: {
      // The entire public API takes method references — `ngUnlock(this.save)`,
      // `[ngLock]="save"`, `ngLockSignal(this.save)`. Detaching a method from its
      // object is the calling convention here, not a mistake: the decorator stores
      // the lock state on the function itself and re-binds `this` when it runs.
      '@typescript-eslint/unbound-method': 'off',
      // a leading underscore marks a parameter kept only to satisfy a signature
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    // The library decorates arbitrary user methods, whose signatures it cannot know:
    // `NgLockFunction` and `NgLockElementFinder` are deliberately untyped, and the
    // decorator reaches into rxjs internals to patch a subscriber.
    files: ['projects/ng-lock/**/*.ts', 'projects/ng-lock-demo/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
  {
    files: ['projects/ng-lock/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'ng', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'ng', style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['projects/ng-lock-demo/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      // the demo deliberately shows a locked method that never unlocks itself
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
  {
    // Test components are declared inline and deliberately break the naming rules.
    files: ['**/*.spec.ts'],
    rules: {
      '@angular-eslint/component-selector': 'off',
      '@typescript-eslint/dot-notation': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended],
  },
  // Must stay last: turns off every rule that conflicts with Prettier.
  prettier,
);
