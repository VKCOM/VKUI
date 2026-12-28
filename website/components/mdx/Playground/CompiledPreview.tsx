'use client';

import * as React from 'react';
import { PanelSpinner } from '@vkontakte/vkui';
import { previews } from '@/generated/previews';

class PreviewBoundary extends React.Component<React.PropsWithChildren, { error: string | null }> {
  state: { error: string | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }

  render() {
    return this.state.error ? <pre>{this.state.error}</pre> : this.props.children;
  }
}

function PendingPreview() {
  const [delayed, setDelayed] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setDelayed(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  return delayed ? (
    <pre role="alert">Превью ещё не готово. Проверьте ошибки генерации в терминале.</pre>
  ) : (
    <PanelSpinner visibilityDelay={250} />
  );
}

export function CompiledPreview({ previewId }: { previewId: string }) {
  const Preview = previews[previewId];
  // В dev обновления MDX и реестра превью приходят отдельно.
  if (process.env.NODE_ENV === 'development' && !Preview) {
    return <PendingPreview key={previewId} />;
  }
  if (!Preview) {
    throw new Error(`Missing compiled Playground: ${previewId}`);
  }

  return (
    <PreviewBoundary key={previewId}>
      <React.Suspense fallback={<PanelSpinner visibilityDelay={250} />}>
        <Preview />
      </React.Suspense>
    </PreviewBoundary>
  );
}
