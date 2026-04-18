import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { getStudentStats, getTpoStats } from '../services/analyticsService';
import Sidebar from '../components/layout/Sidebar';
import { useTheme } from '../context/ThemeContext';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, CartesianGrid
} from 'recharts';
import { TrendingUp, Users, Briefcase, Award, Target, BarChart3, PieChart as PieIcon, Activity } from 'lucide-react';

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6'];

const Analytics: React.FC = () => {
    const { user } = useUser();
    const { isDark } = useTheme();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = (user?.role === 'TPO' || user?.role === 'ADMIN')
                    ? await getTpoStats()
                    : await getStudentStats();
                setStats(data);
            } catch (err) {
                console.error("Failed to fetch analytics", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [user]);

    const tooltipStyle = {
        contentStyle: {
            background: isDark ? '#1a1a2e' : '#ffffff',
            border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(139,92,246,0.2)',
            borderRadius: '12px',
            padding: '12px 16px',
            color: isDark ? '#fff' : '#2d1b4e',
            fontSize: '12px',
            fontWeight: 600,
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
        }
    };

    const isTPO = user?.role === 'TPO' || user?.role === 'ADMIN';

    // Prepare chart data
    const statusData = stats?.statusDistribution
        ? Object.entries(stats.statusDistribution).map(([name, value]) => ({ name, value }))
        : [];

    const branchData = stats?.branchStats
        ? Object.entries(stats.branchStats).map(([branch, data]: [string, any]) => ({
            branch,
            total: data.total || 0,
            placed: data.placed || 0,
            rate: data.total > 0 ? Math.round((data.placed || 0) / data.total * 100) : 0
        }))
        : [];

    const driveData = stats?.driveApplicationStats || [];

    const companyData = stats?.companyStats
        ? Object.entries(stats.companyStats).map(([name, count]) => ({ name, drives: count }))
        : [];

    return (
        <div className={`flex min-h-screen overflow-hidden ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            <Sidebar />
            <main className="flex-1 ml-20 flex flex-col h-screen overflow-y-auto custom-scrollbar">
                {/* Header */}
                <header className={`h-20 backdrop-blur-xl border-b flex items-center justify-between px-8 sticky top-0 z-50 ${isDark ? 'bg-[#0a0a0f]/80 border-white/5' : 'bg-white/70 border-purple-200/30'}`}>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                            <BarChart3 size={24} className="text-white" />
                        </div>
                        <div>
                            <h1 className={`text-xl font-bold bg-clip-text text-transparent ${isDark ? 'bg-gradient-to-r from-white to-white/60' : 'bg-gradient-to-r from-[#2d1b4e] to-[#6b5b8a]'}`}>
                                {isTPO ? 'Placement Analytics' : 'Performance Analytics'}
                            </h1>
                            <p className={`text-xs ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>
                                {isTPO ? 'Comprehensive placement insights & metrics' : 'Track your placement journey'}
                            </p>
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className={`h-36 rounded-[32px] animate-pulse ${isDark ? 'bg-white/5' : 'bg-purple-100/50'}`} />
                            ))}
                        </div>
                    ) : isTPO ? (
                        <>
                            {/* TPO Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <StatCard icon={<Users size={20} />} title="Total Students" value={stats?.totalStudents || 0} color="from-purple-500 to-indigo-500" bg="bg-purple-500/10 text-purple-400" isDark={isDark} />
                                <StatCard icon={<Award size={20} />} title="Placed Students" value={stats?.placedStudents || 0} color="from-emerald-500 to-teal-500" bg="bg-emerald-500/10 text-emerald-400" isDark={isDark} />
                                <StatCard icon={<Briefcase size={20} />} title="Active Drives" value={stats?.activeDrives || 0} color="from-blue-500 to-cyan-500" bg="bg-blue-500/10 text-blue-400" isDark={isDark} />
                                <StatCard icon={<TrendingUp size={20} />} title="Avg Package" value={stats?.avgPackage || '0 LPA'} color="from-amber-500 to-orange-500" bg="bg-amber-500/10 text-amber-400" isDark={isDark} />
                            </div>

                            {/* Placement Rate + Status Distribution */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Placement Rate Card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className={`lg:col-span-4 rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                                >
                                    <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                            <Target size={20} className="text-emerald-400" />
                                        </div>
                                        Placement Rate
                                    </h3>
                                    <div className="flex items-center justify-center">
                                        <div className="relative w-48 h-48">
                                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                                                <circle cx="100" cy="100" r="80" fill="none" stroke={isDark ? '#ffffff0d' : '#e8d5f5'} strokeWidth="16" />
                                                <circle cx="100" cy="100" r="80" fill="none" stroke="url(#gradient)" strokeWidth="16"
                                                    strokeDasharray={`${(stats?.placementRate || 0) * 5.03} 502.65`}
                                                    strokeLinecap="round" />
                                                <defs>
                                                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                                        <stop offset="0%" stopColor="#8b5cf6" />
                                                        <stop offset="100%" stopColor="#06b6d4" />
                                                    </linearGradient>
                                                </defs>
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                <span className="text-4xl font-black tracking-tighter">{stats?.placementRate || 0}%</span>
                                                <span className={`text-xs font-bold mt-1 ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>PLACED</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className={`mt-6 grid grid-cols-2 gap-4 text-center text-xs font-bold ${isDark ? 'text-white/50' : 'text-[#6b5b8a]'}`}>
                                        <div>
                                            <div className={`text-xl font-black ${isDark ? 'text-white' : 'text-[#2d1b4e]'}`}>{stats?.placedStudents || 0}</div>
                                            <div>Placed</div>
                                        </div>
                                        <div>
                                            <div className={`text-xl font-black ${isDark ? 'text-white' : 'text-[#2d1b4e]'}`}>{(stats?.totalStudents || 0) - (stats?.placedStudents || 0)}</div>
                                            <div>Unplaced</div>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Application Status Distribution */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className={`lg:col-span-8 rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                                >
                                    <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                            <PieIcon size={20} className="text-blue-400" />
                                        </div>
                                        Application Status Distribution
                                    </h3>
                                    {statusData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height={280}>
                                            <PieChart>
                                                <Pie data={statusData} cx="50%" cy="50%" outerRadius={100} innerRadius={50} dataKey="value" nameKey="name" paddingAngle={3}>
                                                    {statusData.map((_, idx) => (
                                                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip {...tooltipStyle} />
                                                <Legend formatter={(value) => <span style={{ color: isDark ? '#fff' : '#2d1b4e', fontSize: '12px', fontWeight: 600 }}>{value}</span>} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className={`flex items-center justify-center h-[280px] text-sm ${isDark ? 'text-white/30' : 'text-[#6b5b8a]/50'}`}>No application data yet</div>
                                    )}
                                </motion.div>
                            </div>

                            {/* Branch-wise Placement Stats */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                        <BarChart3 size={20} className="text-purple-400" />
                                    </div>
                                    Branch-wise Placement Stats
                                </h3>
                                {branchData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={320}>
                                        <BarChart data={branchData} barGap={8}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff0d' : '#e8d5f5'} />
                                            <XAxis dataKey="branch" tick={{ fill: isDark ? '#ffffff66' : '#6b5b8a', fontSize: 12, fontWeight: 600 }} />
                                            <YAxis tick={{ fill: isDark ? '#ffffff66' : '#6b5b8a', fontSize: 12 }} />
                                            <Tooltip {...tooltipStyle} />
                                            <Bar dataKey="total" name="Total Students" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                                            <Bar dataKey="placed" name="Placed" fill="#10b981" radius={[8, 8, 0, 0]} />
                                            <Legend formatter={(value) => <span style={{ color: isDark ? '#fff' : '#2d1b4e', fontSize: '12px', fontWeight: 600 }}>{value}</span>} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className={`flex items-center justify-center h-[320px] text-sm ${isDark ? 'text-white/30' : 'text-[#6b5b8a]/50'}`}>No branch data available</div>
                                )}
                            </motion.div>

                            {/* Drive Applications + Company Participation */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Top Drives by Applications */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                                >
                                    <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                                            <Activity size={20} className="text-cyan-400" />
                                        </div>
                                        Top Drives by Applications
                                    </h3>
                                    {driveData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height={300}>
                                            <BarChart data={driveData} layout="vertical" barGap={4}>
                                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#ffffff0d' : '#e8d5f5'} />
                                                <XAxis type="number" tick={{ fill: isDark ? '#ffffff66' : '#6b5b8a', fontSize: 12 }} />
                                                <YAxis dataKey="companyName" type="category" width={100} tick={{ fill: isDark ? '#ffffff66' : '#6b5b8a', fontSize: 11, fontWeight: 600 }} />
                                                <Tooltip {...tooltipStyle} />
                                                <Bar dataKey="applications" name="Applications" fill="#06b6d4" radius={[0, 8, 8, 0]} />
                                                <Bar dataKey="selected" name="Selected" fill="#10b981" radius={[0, 8, 8, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className={`flex items-center justify-center h-[300px] text-sm ${isDark ? 'text-white/30' : 'text-[#6b5b8a]/50'}`}>No drive data to display</div>
                                    )}
                                </motion.div>

                                {/* Company Participation */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6 }}
                                    className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                                >
                                    <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                            <Briefcase size={20} className="text-amber-400" />
                                        </div>
                                        Company Participation
                                    </h3>
                                    {companyData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie data={companyData} cx="50%" cy="50%" outerRadius={100} innerRadius={40} dataKey="drives" nameKey="name" paddingAngle={3}>
                                                    {companyData.map((_, idx) => (
                                                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip {...tooltipStyle} />
                                                <Legend formatter={(value) => <span style={{ color: isDark ? '#fff' : '#2d1b4e', fontSize: '11px', fontWeight: 600 }}>{value}</span>} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className={`flex items-center justify-center h-[300px] text-sm ${isDark ? 'text-white/30' : 'text-[#6b5b8a]/50'}`}>No company data</div>
                                    )}
                                </motion.div>
                            </div>

                            {/* Summary Row */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.7 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <h3 className="text-lg font-bold mb-6">Summary</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                    <SummaryItem label="Total Applications" value={stats?.totalApplications || 0} isDark={isDark} />
                                    <SummaryItem label="Total Drives" value={stats?.totalDrives || 0} isDark={isDark} />
                                    <SummaryItem label="Placement Rate" value={`${stats?.placementRate || 0}%`} isDark={isDark} />
                                    <SummaryItem label="Companies" value={companyData.length} isDark={isDark} />
                                </div>
                            </motion.div>
                        </>
                    ) : (
                        /* Student Analytics */
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <StatCard icon={<Briefcase size={20} />} title="Applications" value={stats?.totalApplications || 0} color="from-blue-500 to-indigo-500" bg="bg-blue-500/10 text-blue-400" isDark={isDark} />
                                <StatCard icon={<Users size={20} />} title="Interviews" value={stats?.interviewsScheduled || 0} color="from-purple-500 to-pink-500" bg="bg-purple-500/10 text-purple-400" isDark={isDark} />
                                <StatCard icon={<Award size={20} />} title="Offers" value={stats?.offersReceived || 0} color="from-emerald-500 to-teal-500" bg="bg-emerald-500/10 text-emerald-400" isDark={isDark} />
                                <StatCard icon={<Target size={20} />} title="Available Drives" value={stats?.drivesEligible || 0} color="from-amber-500 to-orange-500" bg="bg-amber-500/10 text-amber-400" isDark={isDark} />
                            </div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                        <Activity size={20} className="text-purple-400" />
                                    </div>
                                    Your Journey Overview
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                                    <SummaryItem label="Success Rate" value={
                                        (stats?.totalApplications || 0) > 0
                                            ? `${Math.round(((stats?.offersReceived || 0) / (stats?.totalApplications || 1)) * 100)}%`
                                            : '0%'
                                    } isDark={isDark} />
                                    <SummaryItem label="Applications Sent" value={stats?.totalApplications || 0} isDark={isDark} />
                                    <SummaryItem label="Rejections" value={stats?.rejections || 0} isDark={isDark} />
                                    <SummaryItem label="Drives Available" value={stats?.drivesEligible || 0} isDark={isDark} />
                                </div>
                            </motion.div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};

const StatCard = ({ icon, title, value, bg, isDark }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`backdrop-blur-xl border p-6 rounded-[32px] transition-all group shadow-xl hover:shadow-2xl ${isDark ? 'bg-[#12121a] border-white/5 hover:border-white/20' : 'bg-white/75 border-purple-200/30 hover:border-purple-300/50'}`}
    >
        <div className="flex justify-between items-start mb-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bg} group-hover:scale-110 transition-transform shadow-lg`}>
                {icon}
            </div>
        </div>
        <div className={`text-3xl font-black mb-1 tracking-tighter ${isDark ? 'text-white' : 'text-[#2d1b4e]'}`}>{value}</div>
        <div className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>{title}</div>
    </motion.div>
);

const SummaryItem = ({ label, value, isDark }: any) => (
    <div className={`text-center p-4 rounded-2xl ${isDark ? 'bg-white/[0.03]' : 'bg-purple-50/50'}`}>
        <div className={`text-2xl font-black tracking-tighter ${isDark ? 'text-white' : 'text-[#2d1b4e]'}`}>{value}</div>
        <div className={`text-xs font-bold mt-1 ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>{label}</div>
    </div>
);

export default Analytics;
