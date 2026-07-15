import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'system', // 'light', 'dark', 'system'
      color: 'indigo', // 'indigo', 'emerald', 'rose', 'amber', 'violet', 'sky'
      scale: 'standard', // 'compact', 'standard', 'large'
      radius: 'rounded', // 'sharp', 'rounded', 'pill'
      
      setTheme: (theme) => set({ theme }),
      setColor: (color) => set({ color }),
      setScale: (scale) => set({ scale }),
      setRadius: (radius) => set({ radius }),
      
      resetToDefaults: () => set({
        theme: 'system',
        color: 'indigo',
        scale: 'standard',
        radius: 'rounded'
      })
    }),
    {
      name: 'findve-appearance',
    }
  )
);

export default useThemeStore;
