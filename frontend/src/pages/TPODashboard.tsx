import { useState } from 'react';
import JobApproval from '../components/JobApproval';
import StudentManagement from '../components/StudentManagement';
import CourseManagement from '../components/CourseManagement';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import { Briefcase, Users, BookOpen, LogOut, Sparkles, BarChart3 } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import Analytics from './Analytics';

const TPODashboard = () => {
    const [activeTab, setActiveTab] = useState<'jobs' | 'students' | 'courses' | 'analytics'>('jobs');
    const navigate = useNavigate();
    const { user } = useUser();
    const { isDark } = useTheme();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/auth');
    };

    const tabs = [
        { key: 'jobs' as const, label: 'Job Approvals', icon: Briefcase },
        { key: 'students' as const, label: 'Student Manager', icon: Users },
        { key: 'courses' as const, label: 'Courses', icon: BookOpen },
        { key: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    ];

    return (
        <div className={`flex min-h-screen overflow-hidden ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            <Sidebar />

            <div className="flex-1 ml-20 flex flex-col h-screen overflow-y-auto custom-scrollbar">
                <header className={`h-24 backdrop-blur-xl border-b flex items-center justify-between px-10 sticky top-0 z-[100] ${isDark ? 'bg-[#0a0a0f]/80 border-white/5' : 'bg-white/70 border-purple-200/30'}`}>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 flex items-center justify-center text-[#8b5cf6]">
                            <Sparkles size={24} />
                        </div>
                        <div>
                            <h1 className={`text-2xl font-bold bg-clip-text text-transparent ${isDark ? 'bg-gradient-to-r from-white to-white/60' : 'bg-gradient-to-r from-[#2d1b4e] to-[#6b5b8a]'}`}>
                                TPO Control Center
                            </h1>
                            <p className={`text-xs mt-1 ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>Welcome back, {user?.name?.split(' ')[0] || 'Administrator'}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="group flex items-center gap-3 px-6 py-3 text-sm font-bold text-red-400 bg-red-500/5 border border-red-500/10 rounded-2xl hover:bg-red-500 hover:text-white transition-all transform hover:-translate-y-0.5 active:scale-95"
                    >
                        <LogOut size={18} className="transition-transform group-hover:translate-x-1" />
                        Logout
                    </button>
                </header>

                <div className="p-10 flex-1">
                    {/* Tabs */}
                    <div className={`flex gap-3 mb-10 p-2 rounded-3xl w-fit border backdrop-blur-xl ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-white/50 border-purple-200/30'}`}>
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.key}
                                    className={`flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold transition-all ${activeTab === tab.key
                                        ? 'bg-[#8b5cf6] text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]'
                                        : isDark ? 'text-white/40 hover:text-white hover:bg-white/5' : 'text-[#6b5b8a] hover:text-[#2d1b4e] hover:bg-purple-100/50'}`}
                                    onClick={() => setActiveTab(tab.key)}
                                >
                                    <Icon size={18} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {activeTab === 'jobs' && <JobApproval />}
                        {activeTab === 'students' && <StudentManagement />}
                        {activeTab === 'courses' && <CourseManagement />}
                        {activeTab === 'analytics' && (
                            <div className="-m-10 -ml-20">
                                <Analytics />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TPODashboard;
