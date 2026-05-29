// theme.ts - Lógica para alternar entre Dark e Light Mode

import { storage } from './utils.js';

const THEME_KEY = 'biblioteca-theme';

/**
 * Carrega o tema salvo no storage ou define 'light' como padrão.
 */
export function loadTheme(): void {
    const savedTheme = storage.load<string>(THEME_KEY) || 'light';
    setTheme(savedTheme);
}

/**
 * Alterna entre o tema claro e escuro.
 */
export function toggleTheme(): void {
    const currentTheme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

/**
 * Define o tema da aplicação (adiciona/remove classes no <body>).
 * @param theme 'light' ou 'dark'
 */
function setTheme(theme: string): void {
    const themeIcon = document.getElementById('theme-icon');

    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        if (themeIcon) themeIcon.innerHTML = '<i data-lucide="sun"></i>'; // Sol para indicar que pode mudar para claro
    } else {
        document.body.classList.remove('dark-mode');
        if (themeIcon) themeIcon.innerHTML = '<i data-lucide="moon"></i>'; // Lua para indicar que pode mudar para escuro
    }

    storage.save(THEME_KEY, theme);

    // Re-renderiza ícones Lucide após a mudança de tema
    if (typeof (window as any).lucide !== 'undefined') {
        (window as any).lucide.createIcons();
    }
}