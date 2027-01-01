export const themes = {
  modern: () => import('./modern.js'),
  classic: () => import('./classic.js'),
  redline: () => import('./redline.js'),
  ironclad: () => import('./ironclad.js'),
  heritage: () => import('./heritage.js'),
  dispatch: () => import('./dispatch.js'),
  workhorse: () => import('./workhorse.js'),
  nexus: () => import('./nexus.js'),
};
