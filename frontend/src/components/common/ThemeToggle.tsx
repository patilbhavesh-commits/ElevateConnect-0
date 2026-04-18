import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = () => {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="theme-toggle-btn fixed bottom-6 right-6 z-[9999] w-12 h-12 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 group"
            style={{
                background: isDark
                    ? 'linear-gradient(135deg, #f59e0b, #f97316)'
                    : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                boxShadow: isDark
                    ? '0 4px 20px rgba(245, 158, 11, 0.4)'
                    : '0 4px 20px rgba(99, 102, 241, 0.4)',
            }}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
            {isDark ? (
                <Sun size={20} className="text-white" />
            ) : (
                <Moon size={20} className="text-white" />
            )}
            <div className="absolute right-full mr-3 px-3 py-1.5 bg-black/80 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap backdrop-blur-md">
                {isDark ? 'Light Mode' : 'Dark Mode'}
            </div>
        </button>
    );
};

export default ThemeToggle;
