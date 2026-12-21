import * as React from 'react';
import { Preview } from './Preview';
import type { LiveCodeEditorParameters } from './types';
import { useLiveCodeEditorState } from './useLiveCodeEditorState';
import { fromURLSafeBase64 } from './utils';

interface LivePreviewPropsBase {
  storyId: string;
  storyArgs?: any;
  fallback: React.JSX.Element;
  name?: string;
  code?: string;
  updateStoryCompilingStatus: (compiling: boolean) => void;
  notify: (message: string) => void;
}

type LivePreviewProps = LivePreviewPropsBase &
  Pick<LiveCodeEditorParameters, 'getGlobals' | 'extraLibs' | 'scope'> & {
    withDecorators: (renderComponent: () => React.JSX.Element) => () => React.JSX.Element;
  };

export const LivePreview = ({
  storyId,
  storyArgs,
  fallback,
  name = 'Story',
  getGlobals,
  extraLibs = {},
  scope,
  withDecorators,
  code = '',
  updateStoryCompilingStatus,
  notify,
}: LivePreviewProps): React.JSX.Element => {
  const [
    {
      stories: { [storyId]: storyState },
    },
    setLiveCodeEditorState,
  ] = useLiveCodeEditorState();
  // Library loaders can be recreated across renders.
  const extraLibNames = JSON.stringify(Object.keys(extraLibs));

  React.useEffect(() => {
    setLiveCodeEditorState((state) => ({ ...state, extraLibs }));
  }, [extraLibNames, setLiveCodeEditorState]);

  React.useEffect(() => {
    const liveCodeEditorQuery = new URLSearchParams(window.location.search).get('live_code_editor');

    if (!liveCodeEditorQuery) {
      return;
    }

    try {
      setLiveCodeEditorState((state) => {
        if (state.stories[storyId]?.code) {
          return state;
        }

        const data = JSON.parse(fromURLSafeBase64(liveCodeEditorQuery)) as {
          storyId: string;
          code: string;
        };
        if (data.storyId !== storyId) {
          return state;
        }

        return {
          ...state,
          stories: {
            ...state.stories,
            [storyId]: {
              ...state.stories[storyId],
              code: data.code,
              initialCode: code,
            },
          },
        };
      });
    } catch {
      notify('Ошибка! Не удалось распарсить код из параметра.');
    }
  }, [code, notify, setLiveCodeEditorState, storyId]);

  if (!storyState) {
    return fallback;
  }

  return (
    <Preview
      getGlobals={getGlobals}
      scope={scope}
      code={storyState.code}
      componentProps={storyArgs}
      name={name}
      fallback={fallback}
      withDecorators={withDecorators}
      updateStoryCompilingStatus={updateStoryCompilingStatus}
    />
  );
};
