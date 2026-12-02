import type { Decorator, Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '../src/styles/index.css';
import { Toaster } from '../src/components/Toast';
import { MizDocsPage } from '../src/docs/DocsPage';

const withTheme: Decorator = (Story, ctx) => {
  const theme = ctx.globals.theme ?? 'partner';
  const dir = ctx.globals.dir ?? 'ltr';
  useEffect(() => {
    document.documentElement.setAttribute('data-miz-theme', theme);
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', dir === 'rtl' ? 'ar' : 'en');
  }, [theme, dir]);
  return (
    <div data-miz-theme={theme} dir={dir} className="miz-root">
      <Story />
      <Toaster dir={dir} />
    </div>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Product theme',
      toolbar: { title: 'Theme', icon: 'paintbrush', items: [{ value: 'partner', title: 'Partner (Poppins)' }, { value: 'app', title: 'App (Satoshi)' }], dynamicTitle: true },
    },
    dir: {
      description: 'Text direction',
      toolbar: { title: 'Direction', icon: 'transfer', items: [{ value: 'ltr', title: 'LTR (EN/FR)' }, { value: 'rtl', title: 'RTL (Arabic)' }], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'partner', dir: 'ltr' },
  parameters: {
    layout: 'centered',
    controls: { expanded: true, matchers: { color: /(background|color)$/i }, exclude: /^(icon|leadingIcon|trailingIcon|footer|header|actions?|items|columns|rows|options)$/ },
    a11y: { test: 'error' },
    docs: { page: MizDocsPage, codePanel: true },
    options: { storySort: { order: ['Introduction', ['Introduction', 'Component status'], 'Foundations', 'Components', ['Actions', 'Forms', 'Data display', 'Navigation', 'Overlays', 'Feedback'], 'Dashboard', 'Pages'] } },
  },
};
export default preview;
