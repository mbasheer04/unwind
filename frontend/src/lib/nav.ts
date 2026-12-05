import { router, type Href } from 'expo-router';

export type Params = Record<string, string>;

const href = (path: string, params?: Params) => (params ? { pathname: path, params } : path) as Href;

/** Move forward. The back stack keeps the screen you came from. */
export const go = (path: string, params?: Params) => router.push(href(path, params));

/** Move on without leaving a way back: finished actions and tab switches. */
export const swap = (path: string, params?: Params) => router.replace(href(path, params));

/** Back if there is somewhere to go, else a fixed fallback so a cold load never dead-ends. */
export const back = (fallback: string) => {
  if (router.canGoBack()) router.back();
  else router.replace(href(fallback));
};

/** Make `path` the only screen: for finishing onboarding, signing in or out, so back never returns to setup. */
export const reset = (path: string, params?: Params) => {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href(path, params));
};
