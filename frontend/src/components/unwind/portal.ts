import { createContext } from 'react';

/** Web only: the element sheets render into (the phone frame). null means the page body. */
export const PortalHost = createContext<unknown>(null);
