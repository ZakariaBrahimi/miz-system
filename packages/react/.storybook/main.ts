import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/react-vite', options: {} },
  async viteFinal(cfg) {
    // The package vite.config builds a library; Storybook needs an app build.
    if (cfg.build) delete cfg.build.lib;
    if (cfg.build?.rollupOptions) delete cfg.build.rollupOptions.external;
    // Docs pages read Flutter sources from ../flutter for the "Flutter" tab.
    cfg.server = { ...cfg.server, fs: { ...cfg.server?.fs, allow: ['../..'] } };
    return cfg;
  },
};
export default config;
