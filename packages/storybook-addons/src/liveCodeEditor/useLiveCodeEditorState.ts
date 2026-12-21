import { useSyncExternalStore } from 'react';
import { ADDON_ID } from './constants';
import { createStore, type Store } from './createStore';
import type { ExtraLibs, StoryState } from './types';

interface LiveCodeEditorState {
  extraLibs: ExtraLibs;
  stories: Record<string, StoryState>;
}

type LiveCodeEditorStore = Store<LiveCodeEditorState>;

declare global {
  interface Window {
    _addon_live_code_editor_store?: LiveCodeEditorStore;
  }
}

const storeRegisteredEvent = `${ADDON_ID}/store-registered`;
const initialState: LiveCodeEditorState = { extraLibs: {}, stories: {} };
const fallbackStore = createStore(initialState);
let storeSelection: Store<LiveCodeEditorStore> | undefined;

function* getAccessibleFrames(start: Window) {
  let frame = start;
  while (true) {
    try {
      // Access to the document follows the same browser policy as access to the store.
      void frame.document;
      yield frame;
    } catch {
      // A nearer cross-origin frame can still have a same-origin ancestor.
    }

    const parent = frame.parent;
    if (parent === frame) {
      return;
    }
    frame = parent;
  }
}

function findStore(frames: Iterable<Window>): LiveCodeEditorStore {
  for (const frame of frames) {
    const store = frame._addon_live_code_editor_store;
    if (store) {
      return store;
    }
  }
  return fallbackStore;
}

function getStoreSelection() {
  return (storeSelection ??= createStore(findStore(getAccessibleFrames(window))));
}

function subscribeToStoreSelection(onChange: () => void) {
  const selection = getStoreSelection();
  const unsubscribe = selection.subscribe(onChange);
  const frames = Array.from(getAccessibleFrames(window));

  const updateStore = () => {
    const previousStore = selection.getState();
    const nextStore = findStore(frames);
    if (nextStore === previousStore) {
      return;
    }

    const fallbackState = fallbackStore.getState();
    if (previousStore === fallbackStore && fallbackState !== initialState) {
      // Preserve local edits without replacing changes already made in the manager.
      nextStore.setState((state) => ({
        extraLibs: { ...fallbackState.extraLibs, ...state.extraLibs },
        stories: { ...fallbackState.stories, ...state.stories },
      }));
      fallbackStore.setState(initialState);
    }
    selection.setState(nextStore);
  };

  for (const frame of frames) {
    frame.addEventListener(storeRegisteredEvent, updateStore);
  }
  updateStore();

  return () => {
    unsubscribe();
    for (const frame of frames) {
      frame.removeEventListener(storeRegisteredEvent, updateStore);
    }
  };
}

const getSelectedStore = () => getStoreSelection().getState();
const getServerStore = () => fallbackStore;
const getServerState = () => initialState;

export const useLiveCodeEditorState = () => {
  const store = useSyncExternalStore(subscribeToStoreSelection, getSelectedStore, getServerStore);
  return [
    useSyncExternalStore(store.subscribe, store.getState, getServerState),
    store.setState,
  ] as const;
};

export const registerLiveCodeEditorStore = () => {
  if (typeof window !== 'undefined' && !window._addon_live_code_editor_store) {
    window._addon_live_code_editor_store = createStore(initialState);
    window.dispatchEvent(new Event(storeRegisteredEvent));
  }
};
