import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { login, register } from '../services/authService';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';

const Auth: React.FC = () => {
    const { isDark } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);
    const [selectedRole, setSelectedRole] = useState('STUDENT');
    const [showPassword, setShowPassword] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        branch: '',
        cgpa: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (location.state?.mode === 'register') {
            setIsLogin(false);
        } else if (location.state?.mode === 'login') {
            setIsLogin(true);
        }
    }, [location.state]);

    const roles = [
        { id: 'STUDENT', label: 'Student' },
        { id: 'TPO', label: 'TPO Admin' },
        { id: 'ALUMNI', label: 'Alumni' },
        { id: 'HR', label: 'HR' }
    ];

    // Force login mode for TPO/Admin
    useEffect(() => {
        if (selectedRole === 'TPO' || selectedRole === 'ADMIN') {
            setIsLogin(true);
        }
    }, [selectedRole]);

    const benefits = [
        { icon: '⚡', title: 'Track Placements' },
        { icon: '🤝', title: 'Alumni Network' },
        { icon: '📈', title: 'Skill Recovery' },
        { icon: '📊', title: 'Real-time Analytics' }
    ];

    const { setUser } = useUser();
    const { state } = useLocation();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const userData = await login({ email: formData.email, password: formData.password });

                // Use the actual user data from server response
                const user = {
                    id: userData._id || userData.id,
                    name: userData.name,
                    email: userData.email,
                    role: userData.role,
                };

                setUser(user);

                // Redirect based on role
                const roleRoutes: Record<string, string> = {
                    'STUDENT': '/dashboard',
                    'TPO': '/tpo',
                    'ALUMNI': '/alumni',
                    'HR': '/hr',
                    'ADMIN': '/admin/drives'
                };

                const from = (state as any)?.from?.pathname || roleRoutes[user.role] || '/dashboard';
                navigate(from, { replace: true });
            } else {
                await register({
                    ...formData,
                    role: selectedRole,
                    cgpa: formData.cgpa ? parseFloat(formData.cgpa) : null
                });
                setIsLogin(true); // Switch to login after successful register
                setError('Registration successful! Please login.');
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className={`min-h-screen flex items-center justify-center p-6 relative overflow-hidden ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            {/* Background blobs */}
            <div className={`absolute top-[-10%] left-[-10%] w-[500px] h-[500px] blur-[120px] rounded-full animate-pulse ${isDark ? 'bg-purple-500/10' : 'bg-purple-300/20'}`}></div>
            <div className={`absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] blur-[120px] rounded-full animate-pulse ${isDark ? 'bg-blue-500/10' : 'bg-pink-300/20'}`} style={{ animationDelay: '2s' }}></div>

            <div className="w-full max-w-[1200px] grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">

                {/* Left Panel: Benefits */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="hidden lg:flex flex-col gap-8"
                >
                    <div>
                        <h1 className={`text-6xl font-black bg-clip-text text-transparent mb-4 leading-tight ${isDark ? 'bg-gradient-to-br from-white to-purple-400' : 'bg-gradient-to-br from-[#4a1d96] to-[#7c3aed]'}`}>
                            {isLogin ? 'Welcome Back' : 'Start Your Journey'}
                        </h1>
                        <p className={`text-xl max-w-[500px] leading-relaxed ${isDark ? 'text-white/50' : 'text-[#5b4a7a]'}`}>
                            {isLogin
                                ? 'Sign in to continue your journey towards career excellence and placement success.'
                                : 'Join our unified ecosystem to automate your career growth and land the perfect role.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {benefits.map((benefit, i) => (
                            <motion.div
                                key={benefit.title}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 + 0.5 }}
                                className={`p-6 rounded-[24px] backdrop-blur-xl transition-all group ${isDark ? 'bg-white/5 border border-white/10 hover:bg-white/10' : 'bg-white/70 border border-purple-200/50 hover:bg-white/90'} hover:border-purple-500/50`}
                            >
                                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{benefit.icon}</div>
                                <h3 className="font-bold text-lg">{benefit.title}</h3>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>

                {/* Right Panel: Auth Card */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`backdrop-blur-[40px] rounded-[40px] p-8 md:p-12 shadow-2xl relative overflow-hidden ${isDark ? 'bg-white/5 border border-white/10' : 'bg-white/80 border border-purple-200/40 shadow-purple-200/20'}`}
                >
                    {/* Brand Logo */}
                    <div className="flex justify-center mb-8">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center p-2 shadow-2xl overflow-hidden group hover:scale-110 transition-transform ${isDark ? 'bg-[#12121a] border border-white/10' : 'bg-purple-50 border border-purple-200/50'}`}>
                            <img src="/logo.png" alt="ElevateConnect Logo" className="w-full h-full object-contain" />
                        </div>
                    </div>

                    {/* Role Tabs */}
                    <div className={`flex p-1 rounded-2xl mb-8 ${isDark ? 'bg-white/5 border border-white/5' : 'bg-purple-50/60 border border-purple-200/40'}`}>
                        {roles.map((role) => (
                            <button
                                key={role.id}
                                onClick={() => setSelectedRole(role.id)}
                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${selectedRole === role.id
                                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                                    : isDark ? 'text-white/40 hover:text-white/70 hover:bg-white/5' : 'text-[#6b5b8a] hover:text-[#4a1d96] hover:bg-purple-100/50'
                                    }`}
                            >
                                {role.label}
                            </button>
                        ))}
                    </div>

                    {/* Mode Switcher - Hidden for TPO/ADMIN */}
                    {selectedRole !== 'TPO' && selectedRole !== 'ADMIN' ? (
                        <div className="flex gap-8 mb-10 justify-center">
                            <button
                                onClick={() => setIsLogin(true)}
                                className={`text-2xl font-black pb-2 transition-all ${isLogin ? (isDark ? 'text-white' : 'text-[#2d1b4e]') + ' border-b-4 border-purple-500' : isDark ? 'text-white/20 hover:text-white/40' : 'text-[#9d90b8] hover:text-[#6b5b8a]'}`}
                            >
                                Login
                            </button>
                            <button
                                onClick={() => setIsLogin(false)}
                                className={`text-2xl font-black pb-2 transition-all ${!isLogin ? (isDark ? 'text-white' : 'text-[#2d1b4e]') + ' border-b-4 border-purple-500' : isDark ? 'text-white/20 hover:text-white/40' : 'text-[#9d90b8] hover:text-[#6b5b8a]'}`}
                            >
                                Register
                            </button>
                        </div>
                    ) : (
                        <div className="mb-10 text-center">
                            <h2 className="text-2xl font-black text-white border-b-4 border-purple-500 inline-block pb-2">
                                Admin Login
                            </h2>
                        </div>
                    )}

                    {/* Error/Success Msg */}
                    {error && (
                        <div className={`p-4 rounded-xl mb-6 text-sm font-bold text-center ${error.includes('successful') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {error}
                        </div>
                    )}

                    {/* Form Container */}
                    <AnimatePresence mode="wait">
                        <motion.form
                            key={isLogin ? 'login' : 'register'}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                            onSubmit={handleSubmit}
                        >
                            {!isLogin && (
                                <>
                                    <div className="space-y-1">
                                        <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isDark ? 'text-white/30' : 'text-[#5b4a7a]'}`}>Full Name</label>
                                        <input name="name" type="text" value={formData.name} onChange={handleInputChange} placeholder="John Doe" className={`w-full py-4 px-6 rounded-t-2xl outline-none focus:border-purple-500 transition-all ${isDark ? 'bg-white/5 border-b-2 border-white/10 focus:bg-white/10 text-white' : 'bg-purple-50/40 border-b-2 border-purple-200/40 focus:bg-white text-[#2d1b4e]'}`} required />
                                    </div>
                                    {selectedRole === 'STUDENT' && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isDark ? 'text-white/30' : 'text-[#5b4a7a]'}`}>Branch</label>
                                                <input name="branch" type="text" value={formData.branch} onChange={handleInputChange} placeholder="IT/CS" className={`w-full py-4 px-6 rounded-t-2xl outline-none focus:border-purple-500 transition-all ${isDark ? 'bg-white/5 border-b-2 border-white/10 focus:bg-white/10 text-white' : 'bg-purple-50/40 border-b-2 border-purple-200/40 focus:bg-white text-[#2d1b4e]'}`} required />
                                            </div>
                                            <div className="space-y-1">
                                                <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isDark ? 'text-white/30' : 'text-[#5b4a7a]'}`}>CGPA</label>
                                                <input name="cgpa" type="number" step="0.01" value={formData.cgpa} onChange={handleInputChange} placeholder="9.0" className={`w-full py-4 px-6 rounded-t-2xl outline-none focus:border-purple-500 transition-all ${isDark ? 'bg-white/5 border-b-2 border-white/10 focus:bg-white/10 text-white' : 'bg-purple-50/40 border-b-2 border-purple-200/40 focus:bg-white text-[#2d1b4e]'}`} required />
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            <div className="space-y-1">
                                <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isDark ? 'text-white/30' : 'text-[#5b4a7a]'}`}>Email Address</label>
                                <input name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="name@example.com" className={`w-full py-4 px-6 rounded-t-2xl outline-none focus:border-purple-500 transition-all ${isDark ? 'bg-white/5 border-b-2 border-white/10 focus:bg-white/10 text-white' : 'bg-purple-50/40 border-b-2 border-purple-200/40 focus:bg-white text-[#2d1b4e]'}`} required />
                            </div>

                            <div className="space-y-1 relative">
                                <label className={`text-[10px] font-bold uppercase tracking-widest ml-1 ${isDark ? 'text-white/30' : 'text-[#5b4a7a]'}`}>Password</label>
                                <input
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    placeholder="••••••••"
                                    className={`w-full py-4 px-6 rounded-t-2xl outline-none focus:border-purple-500 transition-all ${isDark ? 'bg-white/5 border-b-2 border-white/10 focus:bg-white/10 text-white' : 'bg-purple-50/40 border-b-2 border-purple-200/40 focus:bg-white text-[#2d1b4e]'}`}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-6 bottom-4 text-white/30 hover:text-purple-400 transition-colors"
                                >
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full py-5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl font-black !text-white shadow-xl shadow-purple-500/20 hover:shadow-purple-500/40 hover:-translate-y-1 active:translate-y-0 transition-all mt-4 uppercase tracking-wider ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                style={{ color: '#ffffff' }}
                            >
                                {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                            </button>
                        </motion.form>
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};

export default Auth;
