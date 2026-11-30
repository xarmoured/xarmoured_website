// Applies a colour theme without playing every colour transition on the page. Components animate
// colour for their own state changes (for example the homepage map legend, 0.6 s); a theme switch
// would otherwise run those too, leaving text at in-between colours that fail contrast for a moment.
// Transitions are switched off (see `data-theme-switching` in public-base.css), the theme is set,
// styles are flushed so every element lands on its final colour, then transitions come back.
export function applyTheme(theme: 'dark' | 'light') {
  const root = document.documentElement;
  if (root.dataset.theme === theme) return;
  root.dataset.themeSwitching = '';
  root.dataset.theme = theme;
  void getComputedStyle(root).color;
  requestAnimationFrame(() => {
    delete root.dataset.themeSwitching;
  });
}
