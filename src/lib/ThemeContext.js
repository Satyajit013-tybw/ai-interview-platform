'use client';
import { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback } from 'react';

const ThemeContext = createContext();

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState('dark');
    const [mounted, setMounted] = useState(false);

    useIsomorphicLayoutEffect(() => {
        const savedTheme = localStorage.getItem('interview-ai-theme') || 'dark';
        document.documentElement.classList.add('no-transition');
        document.documentElement.setAttribute('data-theme', savedTheme);
        setTheme(savedTheme);

        // Notify ThreeJS if it's already initialized
        if (window.__updateThreeTheme) {
            window.__updateThreeTheme(savedTheme === 'dark');
        }

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.documentElement.classList.remove('no-transition');
                setMounted(true);
            });
        });
    }, []);

    const toggleTheme = useCallback(() => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        localStorage.setItem('interview-ai-theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);

        // Notify ThreeJS background for instant sync
        if (window.__updateThreeTheme) {
            window.__updateThreeTheme(newTheme === 'dark');
        }
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        return { theme: 'dark', toggleTheme: () => { }, mounted: false };
    }
    return context;
}
