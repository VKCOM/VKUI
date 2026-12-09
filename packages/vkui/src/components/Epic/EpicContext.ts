import { createContext, type RefCallback } from 'react';

export const EpicTabbarBackdropContext = createContext<HTMLDivElement | null>(null);
export const EpicTabbarRefContext = createContext<RefCallback<HTMLDivElement> | null>(null);
