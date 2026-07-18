import { useEffect } from 'react';
import useThemeStore from '../store/useThemeStore';

const ThemeProvider = ({ children }) => {
  const { theme, color, scale, radius } = useThemeStore();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Apply Appearance Settings to Data Attributes
  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-color', color);
    root.setAttribute('data-scale', scale);
    root.setAttribute('data-radius', radius);
  }, [color, scale, radius]);

  return children;
};

export default ThemeProvider;
