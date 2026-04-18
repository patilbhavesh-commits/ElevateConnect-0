import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getActiveDrives, applyForDrive } from '../services/driveService';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import { Briefcase, MapPin, DollarSign, Calendar, CheckCircle, AlertTriangle, Search } from 'lucide-react';

const PlacementDrives: React.FC = () => {
    const { user } = useUser();
    const { isDark } = useTheme();
    const [drives, setDrives] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [applying, setApplying] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();
    const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successCompanyName, setSuccessCompanyName] = useState('');

    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    useEffect(() => {
        const fetchDrivesList = async () => {
            try {
                const data = await getActiveDrives();
                setDrives(data);
            } catch (err: any) {
                setError(err.message || 'Failed to fetch drives');
            } finally {
                setLoading(false);
            }
        };
        fetchDrivesList();
    }, []);

    const handleApply = async (driveId: number, companyName: string) => {
        if (!user) return;
        setApplying(driveId);
        try {
            const userIdStr = user.id || (user as any)._id;
            const userId = parseInt(userIdStr);
            if (isNaN(userId)) throw new Error("Invalid User ID");
            await applyForDrive(userId, driveId);
            const data = await getActiveDrives();
            setDrives(data);
            setSuccessCompanyName(companyName);
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 3000);
        } catch (err: any) {
            showNotification(err.message || 'Failed to apply', 'error');
        } finally {
            setApplying(null);
        }
    };

    const filteredDrives = drives.filter(d => {
        const name = (d.companyName || d.company || '').toLowerCase();
        const role = (d.role || '').toLowerCase();
        const q = searchQuery.toLowerCase();
        return name.includes(q) || role.includes(q);
    });

    return (
        <div className={`flex min-h-screen ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            <Sidebar />

            <main className="flex-1 ml-20 flex flex-col h-screen overflow-y-auto custom-scrollbar">
                {/* Header */}
                <header className={`h-24 backdrop-blur-xl border-b flex items-center justify-between px-10 sticky top-0 z-50 ${isDark ? 'bg-[#0a0a0f]/80 border-white/5' : 'bg-white/70 border-purple-200/30'}`}>
                    <div>
                        <h1 className={`text-2xl font-black tracking-tight bg-clip-text text-transparent ${isDark ? 'bg-gradient-to-r from-white to-white/60' : 'bg-gradient-to-r from-[#2d1b4e] to-[#6b5b8a]'}`}>
                            Active Placement Drives
                        </h1>
                        <p className={`text-xs mt-1 ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>
                            Explore and apply for the latest opportunities
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder="Search by company or role..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={`py-3 px-5 pl-11 rounded-2xl outline-none text-sm font-medium w-64 transition-all border ${isDark
                                    ? 'bg-white/5 border-white/10 focus:border-purple-500/50 focus:bg-white/10'
                                    : 'bg-white/60 border-purple-200/30 focus:border-purple-400 focus:bg-white'}`}
                            />
                            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-white/20' : 'text-[#6b5b8a]'} group-focus-within:text-purple-400 transition-colors`} size={16} />
                        </div>
                    </div>
                </header>

                <div className="p-8 space-y-6">
                    {loading ? (
                        <div className="flex items-center justify-center min-h-[400px]">
                            <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                        </div>
                    ) : error ? (
                        <div className="text-center py-20">
                            <div className="text-4xl mb-4">⚠️</div>
                            <div className="text-red-400 text-xl font-bold mb-4">Failed to load drives</div>
                            <p className={`mb-6 ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>{error}</p>
                            <button onClick={() => window.location.reload()} className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold">
                                Try Again
                            </button>
                        </div>
                    ) : filteredDrives.length === 0 ? (
                        <div className={`text-center py-20 ${isDark ? 'text-white/30' : 'text-[#6b5b8a]'}`}>
                            <div className="text-5xl mb-4">🔍</div>
                            <h3 className="text-lg font-bold mb-2">{searchQuery ? 'No matching drives' : 'No active drives'}</h3>
                            <p className="text-sm">{searchQuery ? 'Try a different search term' : 'Check back later for new opportunities'}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5">
                            {filteredDrives.map((drive, index) => {
                                const companyName = drive.companyName || drive.company || "Unknown Company";
                                const logoLetter = companyName[0] || "C";
                                const pkg = drive.package || drive.salary || "N/A";

                                return (
                                    <motion.div
                                        key={drive.id || index}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.06 }}
                                        className={`p-6 rounded-[24px] backdrop-blur-xl border flex flex-wrap items-center justify-between group cursor-pointer transition-all ${isDark
                                            ? 'bg-white/[0.04] border-white/5 hover:border-[#8b5cf6]/50 hover:bg-white/[0.06]'
                                            : 'bg-white/70 border-purple-200/30 hover:border-purple-400/50 hover:bg-white/90 hover:shadow-lg hover:shadow-purple-500/10'}`}
                                        onClick={() => drive.id && navigate(`/drives/${drive.id}`)}
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] flex items-center justify-center text-xl font-black text-white shadow-lg group-hover:scale-110 transition-transform">
                                                {logoLetter}
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold group-hover:text-purple-400 transition-colors">{companyName}</h3>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className={`flex items-center gap-1 text-xs font-medium ${isDark ? 'text-white/50' : 'text-[#6b5b8a]'}`}>
                                                        <Briefcase size={12} /> {drive.role || "Role N/A"}
                                                    </span>
                                                    <span className={`flex items-center gap-1 text-xs font-medium ${isDark ? 'text-white/50' : 'text-[#6b5b8a]'}`}>
                                                        <MapPin size={12} /> {drive.location || "TBA"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8">
                                            <div className="text-center">
                                                <p className={`text-[10px] uppercase tracking-widest mb-1 ${isDark ? 'text-white/30' : 'text-[#6b5b8a]'}`}>Package</p>
                                                <p className="text-emerald-400 font-bold text-sm flex items-center gap-1"><DollarSign size={12} />{pkg}</p>
                                            </div>
                                            <div className="text-center">
                                                <p className={`text-[10px] uppercase tracking-widest mb-1 ${isDark ? 'text-white/30' : 'text-[#6b5b8a]'}`}>Deadline</p>
                                                <p className={`text-sm font-medium flex items-center gap-1 ${isDark ? 'text-white/70' : 'text-[#2d1b4e]'}`}>
                                                    <Calendar size={12} />
                                                    {drive.deadline ? new Date(drive.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'TBA'}
                                                </p>
                                            </div>
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${drive.status === 'Applied'
                                                ? 'bg-green-500/20 text-green-400 border border-green-500/20'
                                                : 'bg-purple-500/20 text-purple-400 border border-purple-500/20'}`}>
                                                {drive.status || "Open"}
                                            </span>

                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (drive.status !== 'Applied' && drive.id) handleApply(drive.id, companyName);
                                                }}
                                                disabled={drive.status === 'Applied' || applying === drive.id}
                                                className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${drive.status === 'Applied'
                                                    ? (isDark ? 'bg-white/5 text-white/40 cursor-not-allowed' : 'bg-gray-100 text-gray-400 cursor-not-allowed')
                                                    : 'bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] text-white hover:shadow-lg hover:shadow-purple-500/30 hover:-translate-y-0.5'
                                                    } ${applying === drive.id ? 'opacity-50' : ''}`}
                                            >
                                                {applying === drive.id ? 'Applying...' : (drive.status === 'Applied' ? 'Applied ✓' : 'Quick Apply')}
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            {/* Success Modal */}
            <AnimatePresence>
                {showSuccessModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100]">
                        <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className={`rounded-3xl p-8 flex flex-col items-center shadow-2xl max-w-sm text-center border ${isDark
                                ? 'bg-[#15151e] border-green-500/30 shadow-green-500/20'
                                : 'bg-white border-green-200 shadow-green-500/10'}`}
                        >
                            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6 text-green-500">
                                <CheckCircle size={40} />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Application Sent! 🚀</h3>
                            <p className={`mb-6 ${isDark ? 'text-white/60' : 'text-[#6b5b8a]'}`}>
                                Successfully applied to <span className="font-bold">{successCompanyName}</span>. Good luck!
                            </p>
                            <button
                                onClick={() => setShowSuccessModal(false)}
                                className={`px-8 py-2 rounded-xl font-bold transition-all ${isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-purple-100 hover:bg-purple-200 text-[#2d1b4e]'}`}
                            >
                                Awesome
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Notification Toast */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className={`fixed bottom-8 right-8 z-[200] px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 font-bold backdrop-blur-xl ${notification.type === 'success'
                            ? 'bg-green-500/10 border-green-500/20 text-green-400'
                            : 'bg-red-500/10 border-red-500/20 text-red-400'}`}
                    >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${notification.type === 'success' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                            {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                        </div>
                        {notification.message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PlacementDrives;
