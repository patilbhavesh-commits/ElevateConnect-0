import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NotFound = () => {
    const navigate = useNavigate();
    const { isDark } = useTheme();

    return (
        <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center px-8"
            >
                <div className="text-[120px] font-black tracking-tighter bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent leading-none">
                    404
                </div>
                <h2 className="text-2xl font-bold mt-4 mb-2">Page Not Found</h2>
                <p className={`text-sm mb-8 max-w-md mx-auto ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>
                    The page you're looking for doesn't exist or has been moved.
                </p>
                <div className="flex gap-4 justify-center">
                    <button
                        onClick={() => navigate(-1)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold border transition-all ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-white/60 border-purple-200/40 hover:bg-white'}`}
                    >
                        <ArrowLeft size={16} />
                        Go Back
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl text-sm font-bold transition-all hover:shadow-lg hover:shadow-purple-500/20"
                    >
                        <Home size={16} />
                        Home
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default NotFound;
