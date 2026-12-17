import { createContext, type RefCallback } from 'react';

export const EpicTabbarBackdropContext = createContext<readonly HTMLDivElement[]>([]);
export const EpicTabbarRefContext = createContext<RefCallback<HTMLDivElement> | null>(null);
