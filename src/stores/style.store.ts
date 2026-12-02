import { useMediaQuery, useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { watch } from 'vue';

type ThemePreference = 'auto' | 'light' | 'dark';

const THEME_KEY = 'themePreference';
const LEGACY_DARK_KEY = 'isDarkTheme';

/**
 * 老版本只存了一个布尔值,这里迁移成"跟随系统/浅色/深色"三态,避免老用户偏好被重置。
 */
function readStoredPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'auto' || stored === 'light' || stored === 'dark') {
      return stored;
    }
    const legacy = localStorage.getItem(LEGACY_DARK_KEY);
    if (legacy === null) {
      return 'auto';
    }
    return legacy === 'true' ? 'dark' : 'light';
  } catch {
    return 'auto';
  }
}

export const useStyleStore = defineStore('style', {
  state: () => {
    const themePreference = useStorage<ThemePreference>(THEME_KEY, readStoredPreference());
    const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
    const isSmallScreen = useMediaQuery('(max-width: 700px)');
    const isMenuCollapsed = useStorage('isMenuCollapsed', false);

    // On small screens the menu is an overlay: always start closed, whatever was stored.
    if (isSmallScreen.value) {
      isMenuCollapsed.value = true;
    }

    watch(isSmallScreen, (value) => (isMenuCollapsed.value = value));

    return {
      themePreference,
      prefersDark,
      isMenuCollapsed,
      isSmallScreen,
    };
  },

  getters: {
    /** 实际生效的深色状态:'auto' 时跟随系统 */
    isDarkTheme(state): boolean {
      if (state.themePreference === 'auto') {
        return state.prefersDark;
      }
      return state.themePreference === 'dark';
    },

    themePreferenceLabel(state): string {
      if (state.themePreference === 'auto') {
        return '跟随系统';
      }
      return state.themePreference === 'dark' ? '深色' : '浅色';
    },
  },

  actions: {
    setThemePreference(preference: ThemePreference) {
      this.themePreference = preference;
    },

    /** 顶部按钮循环切换:跟随系统 → 浅色 → 深色 */
    cycleThemePreference() {
      const order: ThemePreference[] = ['auto', 'light', 'dark'];
      const currentIndex = order.indexOf(this.themePreference);
      this.themePreference = order[(currentIndex + 1) % order.length];
    },
  },
});
