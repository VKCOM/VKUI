import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { CompiledPreview } from './CompiledPreview';

vi.mock('@vkontakte/vkui', () => ({
  PanelSpinner: () => <div role="status" />,
}));
vi.mock('@/generated/previews', () => ({ previews: {} }));

afterEach(() => vi.unstubAllEnvs());

it('shows a loading state while a development preview is missing from the registry', () => {
  vi.stubEnv('NODE_ENV', 'development');
  expect(renderToStaticMarkup(<CompiledPreview previewId="pending" />)).toContain('role="status"');
});

it('reports missing compiled previews in production', () => {
  vi.stubEnv('NODE_ENV', 'production');
  expect(() => renderToStaticMarkup(<CompiledPreview previewId="missing" />)).toThrow(
    'Missing compiled Playground: missing',
  );
});
