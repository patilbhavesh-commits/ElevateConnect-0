import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import Sidebar from '../components/layout/Sidebar';
import { fetchWithAuth } from '../services/api';
import { AlertTriangle, BookOpen, CheckCircle, ExternalLink, Lock, PlayCircle, Trophy, XCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface Resource {
    id: number;
    title: string;
    url: string;
    platform: string;
    description: string;
    stage: string;
    duration: string;
    category: string;
}

interface Progress {
    id: number;
    completed: boolean;
    completedAt: string | null;
    resource: Resource;
}

interface ImprovementPlan {
    applicationId: number;
    companyName: string;
    role: string;
    rejectionStage: string;
    resources: Resource[];
    progress: Progress[];
    completedCount: number;
    totalCount: number;
    progressPercent: number;
    canReapply: boolean;
}

const stageLabels: Record<string, string> = {
    RESUME_SCREENING: '📄 Resume Screening',
    APTITUDE_TEST: '🧠 Aptitude Test',
    TECHNICAL_INTERVIEW: '💻 Technical Interview',
    HR_INTERVIEW: '🤝 HR Interview',
    FINAL_ROUND: '🏆 Final Round',
};

const stageColors: Record<string, string> = {
    RESUME_SCREENING: 'from-yellow-500 to-orange-500',
    APTITUDE_TEST: 'from-blue-500 to-cyan-500',
    TECHNICAL_INTERVIEW: 'from-purple-500 to-indigo-500',
    HR_INTERVIEW: 'from-pink-500 to-rose-500',
    FINAL_ROUND: 'from-red-500 to-orange-600',
};

const platformColors: Record<string, string> = {
    Udemy: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    Coursera: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    NPTEL: 'bg-green-500/20 text-green-400 border-green-500/30',
};

const ImprovementPage: React.FC = () => {
    const { user } = useUser();
    const { isDark } = useTheme();
    const [plans, setPlans] = useState<ImprovementPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [completing, setCompleting] = useState<number | null>(null);
    const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (user?.id) fetchPlans();
    }, [user]);

    const fetchPlans = async () => {
        try {
            const res = await fetchWithAuth(`/improvements/user/${user?.id}`);
            const data = await res.json();
            setPlans(data);
        } catch (err) {
            console.error('Error fetching improvement plans', err);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (improvementId: number) => {
        setCompleting(improvementId);
        try {
            await fetchWithAuth(`/improvements/complete/${improvementId}`, { method: 'PUT' });
            setNotification({ msg: 'Resource marked as completed! 🎉', type: 'success' });
            setTimeout(() => setNotification(null), 3000);
            fetchPlans();
        } catch (err) {
            setNotification({ msg: 'Failed to mark as completed', type: 'error' });
            setTimeout(() => setNotification(null), 3000);
        } finally {
            setCompleting(null);
        }
    };

    return (
        <div className={`flex min-h-screen ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            <Sidebar />
            <main className="flex-1 ml-20 flex flex-col h-screen overflow-hidden">
                {/* Header */}
                <header className={`h-24 backdrop-blur-xl border-b flex items-center justify-between px-10 sticky top-0 z-[100] ${isDark ? 'bg-[#0a0a0f]/80 border-white/5' : 'bg-white/70 border-purple-200/30'}`}>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30 flex items-center justify-center text-red-400">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h1 className={`text-2xl font-black bg-clip-text text-transparent tracking-tight ${isDark ? 'bg-gradient-to-r from-white to-white/40' : 'bg-gradient-to-r from-[#2d1b4e] to-[#6b5b8a]'}`}>
                                Skill Recovery Center
                            </h1>
                            <p className={`text-xs font-medium ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>
                                Complete free resources to improve and re-apply
                            </p>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10">
                    <div className="max-w-6xl mx-auto space-y-8">
                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : plans.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex flex-col items-center justify-center h-64 text-center"
                            >
                                <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 flex items-center justify-center mb-6">
                                    <Trophy size={48} className="text-green-400" />
                                </div>
                                <h2 className="text-2xl font-black mb-2">No Rejections! 🎉</h2>
                                <p className={`max-w-md ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>
                                    You have no rejected applications requiring improvement. Keep up the great work!
                                </p>
                            </motion.div>
                        ) : (
                            plans.map((plan, idx) => (
                                <motion.div
                                    key={plan.applicationId}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className={`backdrop-blur-xl border rounded-[32px] overflow-hidden ${isDark ? 'bg-white/[0.03] border-white/10' : 'bg-white/75 border-purple-200/30'}`}
                                >
                                    {/* Plan Header */}
                                    <div className={`bg-gradient-to-r ${stageColors[plan.rejectionStage] || 'from-red-500 to-orange-500'} p-[1px] rounded-t-[32px]`}>
                                        <div className="bg-[#0a0a0f] rounded-t-[31px] p-8">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-5">
                                                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stageColors[plan.rejectionStage]} flex items-center justify-center text-3xl font-black shadow-xl`}>
                                                        {plan.companyName[0]}
                                                    </div>
                                                    <div>
                                                        <h2 className="text-2xl font-black">{plan.companyName}</h2>
                                                        <p className="text-white/50">{plan.role}</p>
                                                        <div className="flex items-center gap-3 mt-2">
                                                            <span className="px-3 py-1 bg-red-500/20 border border-red-500/30 text-red-400 rounded-full text-xs font-bold flex items-center gap-1">
                                                                <XCircle size={12} /> Rejected
                                                            </span>
                                                            <span className="px-3 py-1 bg-white/5 border border-white/10 text-white/60 rounded-full text-xs font-bold">
                                                                {stageLabels[plan.rejectionStage] || plan.rejectionStage}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Progress Ring */}
                                                <div className="flex items-center gap-6">
                                                    <div className="relative w-24 h-24">
                                                        <svg className="w-full h-full -rotate-90">
                                                            <circle cx="48" cy="48" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                                                            <circle
                                                                cx="48" cy="48" r="42" fill="none"
                                                                stroke={plan.canReapply ? '#22c55e' : '#8b5cf6'}
                                                                strokeWidth="6"
                                                                strokeDasharray={264}
                                                                strokeDashoffset={264 - (264 * plan.progressPercent / 100)}
                                                                strokeLinecap="round"
                                                            />
                                                        </svg>
                                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                            <span className="text-xl font-black">{plan.progressPercent}%</span>
                                                            <span className="text-[8px] text-white/40 uppercase tracking-widest font-bold">Done</span>
                                                        </div>
                                                    </div>

                                                    {plan.canReapply ? (
                                                        <div className="px-5 py-3 bg-green-500/20 border border-green-500/30 rounded-2xl text-green-400 font-bold text-sm flex items-center gap-2">
                                                            <CheckCircle size={16} /> Ready to Re-apply
                                                        </div>
                                                    ) : (
                                                        <div className="px-5 py-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 font-bold text-sm flex items-center gap-2">
                                                            <Lock size={16} /> Complete to Re-apply
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Resources */}
                                    <div className="p-8 space-y-4">
                                        <h3 className={`text-sm font-black uppercase tracking-widest mb-4 ${isDark ? 'text-white/40' : 'text-[#5b4a7a]'}`}>
                                            📚 Recommended Free Resources ({plan.completedCount}/{plan.totalCount} completed)
                                        </h3>

                                        {plan.progress.map((p) => (
                                            <motion.div
                                                key={p.id}
                                                whileHover={{ scale: 1.01 }}
                                                className={`p-6 rounded-2xl border transition-all ${p.completed
                                                    ? 'bg-green-500/5 border-green-500/20'
                                                    : 'bg-white/[0.03] border-white/10 hover:border-purple-500/30'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${platformColors[p.resource.platform] || 'bg-white/10 text-white/60'}`}>
                                                                {p.resource.platform}
                                                            </span>
                                                            <span className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-white/40">
                                                                {p.resource.category}
                                                            </span>
                                                            <span className="text-[10px] text-white/30">⏱️ {p.resource.duration}</span>
                                                        </div>
                                                        <h4 className="text-lg font-bold mb-1">{p.resource.title}</h4>
                                                        <p className="text-sm text-white/50 leading-relaxed">{p.resource.description}</p>
                                                    </div>

                                                    <div className="flex flex-col gap-2 items-end shrink-0">
                                                        {p.completed ? (
                                                            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-xl text-green-400 font-bold text-sm">
                                                                <CheckCircle size={16} /> Completed
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <a
                                                                    href={p.resource.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl text-white font-bold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                                                                >
                                                                    <PlayCircle size={16} /> Watch Free
                                                                    <ExternalLink size={12} />
                                                                </a>
                                                                <button
                                                                    onClick={() => handleComplete(p.id)}
                                                                    disabled={completing === p.id}
                                                                    className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 font-bold text-sm hover:bg-green-500 hover:text-white transition-all disabled:opacity-50"
                                                                >
                                                                    {completing === p.id ? (
                                                                        <div className="w-4 h-4 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
                                                                    ) : (
                                                                        <CheckCircle size={16} />
                                                                    )}
                                                                    Mark Done
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Notification */}
                <AnimatePresence>
                    {notification && (
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className={`fixed bottom-8 right-8 z-[200] px-6 py-4 rounded-2xl shadow-2xl border font-bold flex items-center gap-3 ${notification.type === 'success'
                                ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                : 'bg-red-500/10 border-red-500/20 text-red-400'
                                }`}
                        >
                            {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                            {notification.msg}
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default ImprovementPage;
