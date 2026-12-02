/** Raw source of every component (React + Flutter) for the docs "Copy code" tabs. */
const react = import.meta.glob<string>('../components/*.tsx', { query: '?raw', import: 'default', eager: true });
const flutter = import.meta.glob<string>('../../../flutter/lib/src/widgets/*.dart', { query: '?raw', import: 'default', eager: true });

const pick = (all: Record<string, string>, file: string) => Object.entries(all).find(([p]) => p.endsWith(`/${file}`))?.[1];

export const reactSource = (file: string) => pick(react, file) ?? `// ${file} not found`;
export const flutterSource = (file: string) => pick(flutter, file) ?? `// ${file} not found`;
