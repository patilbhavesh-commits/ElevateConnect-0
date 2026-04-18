import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { getActiveDrives, applyForDrive } from '../services/driveService';
import { checkEligibility } from '../services/eligibilityService';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/layout/Sidebar';
import { MapPin, Calendar, Briefcase, DollarSign, CheckCircle, XCircle, AlertTriangle, ArrowLeft, GraduationCap, Clock } from 'lucide-react';

const DriveDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useUser();
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const [drive, setDrive] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [eligibility, setEligibility] = useState<{ eligible: boolean; reasons: string[] } | null>(null);
    const [eligibilityLoading, setEligibilityLoading] = useState(false);
    const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    useEffect(() => {
        const fetchDrive = async () => {
            try {
                const drives = await getActiveDrives();
                const found = drives.find((d: any) => d.id.toString() === id);
                setDrive(found);

                // Check eligibility if student
                if (found && user?.role === 'STUDENT') {
                    setEligibilityLoading(true);
                    try {
                        const result = await checkEligibility(found.id);
                        setEligibility(result);
                    } catch (err) {
                        console.error("Failed to check eligibility", err);
                    } finally {
                        setEligibilityLoading(false);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch drive details", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDrive();
    }, [id, user]);

    const handleApply = async () => {
        if (!user || !drive) return;
        setApplying(true);
        try {
            await applyForDrive(parseInt(user.id), drive.id);
            showNotification('Application submitted successfully! 🚀', 'success');
            setTimeout(() => navigate('/applications'), 1500);
        } catch (err: any) {
            showNotification(err.message || 'Failed to apply', 'error');
        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return (
            <div className={`flex min-h-screen ${isDark ? 'bg-[#0a0a0f]' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0]'}`}>
                <Sidebar />
                <div className="flex-1 ml-20 flex items-center justify-center">
                    <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    if (!drive) {
        return (
            <div className={`flex min-h-screen ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
                <Sidebar />
                <div className="flex-1 ml-20 flex items-center justify-center">
                    <div className="text-center">
                        <div className="text-6xl mb-4">🔍</div>
                        <h2 className="text-2xl font-bold mb-2">Drive Not Found</h2>
                        <p className={`mb-6 ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>This drive may have been removed or expired.</p>
                        <button onClick={() => navigate('/placements')} className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-bold">
                            Browse Drives
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const companyName = drive.companyName || drive.company || 'Unknown';
    const pkg = drive.packageValue || drive.package || drive.salary || 'N/A';

    return (
        <div className={`flex min-h-screen ${isDark ? 'bg-[#0a0a0f] text-white' : 'bg-gradient-to-br from-[#ede7f6] via-[#f3e5f5] to-[#fff3e0] text-[#2d1b4e]'}`}>
            <Sidebar />
            <main className="flex-1 ml-20 flex flex-col h-screen overflow-y-auto custom-scrollbar">
                {/* Header */}
                <header className={`h-20 backdrop-blur-xl border-b flex items-center px-8 sticky top-0 z-50 ${isDark ? 'bg-[#0a0a0f]/80 border-white/5' : 'bg-white/70 border-purple-200/30'}`}>
                    <button onClick={() => navigate('/placements')} className={`flex items-center gap-2 text-sm font-bold transition-all ${isDark ? 'text-white/50 hover:text-white' : 'text-[#6b5b8a] hover:text-[#2d1b4e]'}`}>
                        <ArrowLeft size={16} />
                        Back to Drives
                    </button>
                </header>

                <div className="p-8 max-w-5xl mx-auto w-full space-y-8">
                    {/* Hero Banner */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`relative overflow-hidden rounded-[32px] border shadow-2xl ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                    >
                        <div className="h-32 bg-gradient-to-r from-purple-600/30 to-blue-600/30 relative">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30" />
                        </div>
                        <div className="px-10 pb-10 -mt-12">
                            <div className="flex items-end gap-6 mb-6">
                                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center text-4xl font-black shadow-2xl border-4 ${isDark ? 'bg-[#12121a] border-[#12121a] text-white' : 'bg-white border-white text-[#2d1b4e]'}`}>
                                    {companyName[0]}
                                </div>
                                <div className="pb-2">
                                    <h1 className="text-3xl font-black tracking-tight">{companyName}</h1>
                                    <p className={`text-lg font-medium ${isDark ? 'text-white/50' : 'text-[#6b5b8a]'}`}>{drive.role}</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4">
                                <InfoChip icon={<DollarSign size={14} />} label={pkg} color="emerald" isDark={isDark} />
                                <InfoChip icon={<MapPin size={14} />} label={drive.location || 'TBA'} color="blue" isDark={isDark} />
                                <InfoChip icon={<Briefcase size={14} />} label={drive.type || 'Full-time'} color="purple" isDark={isDark} />
                                <InfoChip icon={<Calendar size={14} />} label={`Deadline: ${drive.deadline ? new Date(drive.deadline).toLocaleDateString() : 'TBA'}`} color="amber" isDark={isDark} />
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left - Details */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Description */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                        <Briefcase size={20} className="text-purple-400" />
                                    </div>
                                    Job Description
                                </h3>
                                <p className={`leading-relaxed ${isDark ? 'text-white/60' : 'text-[#5b4a7a]'}`}>
                                    {drive.description || `We are looking for a highly motivated ${drive.role} to join our team at ${companyName}. You will be responsible for developing high-quality solutions and collaborating with cross-functional teams to deliver exceptional results.`}
                                </p>
                            </motion.div>

                            {/* Eligibility Section */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                        <GraduationCap size={20} className="text-blue-400" />
                                    </div>
                                    Eligibility Criteria
                                </h3>
                                <div className="space-y-3">
                                    {drive.minCgpa && (
                                        <EligibilityRow label="Minimum CGPA" value={drive.minCgpa} isDark={isDark} />
                                    )}
                                    {drive.allowedBranches && (
                                        <EligibilityRow label="Allowed Branches" value={drive.allowedBranches} isDark={isDark} />
                                    )}
                                    {drive.maxBacklogs !== null && drive.maxBacklogs !== undefined && (
                                        <EligibilityRow label="Maximum Backlogs" value={drive.maxBacklogs} isDark={isDark} />
                                    )}
                                    {drive.minAttendance && (
                                        <EligibilityRow label="Minimum Attendance" value={`${drive.minAttendance}%`} isDark={isDark} />
                                    )}
                                    {drive.minTenthMarks && (
                                        <EligibilityRow label="10th Marks" value={`${drive.minTenthMarks}%`} isDark={isDark} />
                                    )}
                                    {drive.minTwelfthMarks && (
                                        <EligibilityRow label="12th Marks" value={`${drive.minTwelfthMarks}%`} isDark={isDark} />
                                    )}
                                    {drive.eligibility && (
                                        <EligibilityRow label="Other Requirements" value={drive.eligibility} isDark={isDark} />
                                    )}
                                    {!drive.minCgpa && !drive.allowedBranches && !drive.eligibility && (
                                        <p className={`text-sm ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>No specific eligibility criteria defined for this drive.</p>
                                    )}
                                </div>
                            </motion.div>

                            {/* Schedule */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                        <Clock size={20} className="text-amber-400" />
                                    </div>
                                    Drive Schedule
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <ScheduleCard label="Drive Date" value={drive.date ? new Date(drive.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'TBA'} isDark={isDark} />
                                    <ScheduleCard label="Application Deadline" value={drive.deadline ? new Date(drive.deadline).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'TBA'} isDark={isDark} />
                                    <ScheduleCard label="Status" value="Open" color="text-green-400" isDark={isDark} />
                                </div>
                            </motion.div>
                        </div>

                        {/* Right Sidebar */}
                        <div className="space-y-6">
                            {/* Eligibility Check Result */}
                            {user?.role === 'STUDENT' && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                                >
                                    <h3 className="text-lg font-bold mb-4">Your Eligibility</h3>
                                    {eligibilityLoading ? (
                                        <div className="flex items-center gap-3 py-4">
                                            <div className="w-5 h-5 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                                            <span className={`text-sm ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>Checking eligibility...</span>
                                        </div>
                                    ) : eligibility ? (
                                        <div>
                                            <div className={`flex items-center gap-3 p-4 rounded-2xl mb-4 ${eligibility.eligible
                                                ? (isDark ? 'bg-green-500/10 border border-green-500/20' : 'bg-green-50 border border-green-200')
                                                : (isDark ? 'bg-red-500/10 border border-red-500/20' : 'bg-red-50 border border-red-200')
                                                }`}>
                                                {eligibility.eligible
                                                    ? <CheckCircle size={24} className="text-green-400" />
                                                    : <XCircle size={24} className="text-red-400" />
                                                }
                                                <div>
                                                    <div className={`font-bold ${eligibility.eligible ? 'text-green-400' : 'text-red-400'}`}>
                                                        {eligibility.eligible ? 'You are Eligible! 🎉' : 'Not Eligible'}
                                                    </div>
                                                    <div className={`text-xs ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>
                                                        {eligibility.eligible ? 'You meet all requirements' : 'See details below'}
                                                    </div>
                                                </div>
                                            </div>
                                            {!eligibility.eligible && eligibility.reasons.length > 0 && (
                                                <div className="space-y-2">
                                                    {eligibility.reasons.map((reason, i) => (
                                                        <div key={i} className={`flex items-start gap-2 text-sm p-3 rounded-xl ${isDark ? 'bg-red-500/5 text-red-300' : 'bg-red-50 text-red-600'}`}>
                                                            <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                                                            {reason}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <p className={`text-sm ${isDark ? 'text-white/40' : 'text-[#6b5b8a]'}`}>Unable to determine eligibility</p>
                                    )}
                                </motion.div>
                            )}

                            {/* Apply Button */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className={`rounded-[32px] p-8 border ${isDark ? 'bg-[#12121a] border-white/5' : 'bg-white/75 border-purple-200/30'}`}
                            >
                                <button
                                    onClick={handleApply}
                                    disabled={drive.status === 'Applied' || applying || (eligibility !== null && !eligibility.eligible)}
                                    className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all active:scale-95 ${drive.status === 'Applied'
                                        ? (isDark ? 'bg-white/5 text-white/40 cursor-not-allowed' : 'bg-gray-100 text-gray-400 cursor-not-allowed')
                                        : (eligibility && !eligibility.eligible)
                                            ? (isDark ? 'bg-red-500/10 text-red-400 border border-red-500/20 cursor-not-allowed' : 'bg-red-50 text-red-400 border border-red-200 cursor-not-allowed')
                                            : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xl shadow-purple-500/20 hover:shadow-purple-500/40 hover:-translate-y-1'
                                        }`}
                                >
                                    {applying ? 'Processing...'
                                        : drive.status === 'Applied' ? 'Already Applied ✓'
                                            : (eligibility && !eligibility.eligible) ? 'Not Eligible'
                                                : 'Apply Now 🚀'}
                                </button>
                                {drive.status === 'Applied' && (
                                    <button
                                        onClick={() => navigate('/applications')}
                                        className={`w-full mt-3 py-3 rounded-xl text-xs font-bold transition-all ${isDark ? 'bg-white/5 hover:bg-white/10 text-white/60' : 'bg-purple-50 hover:bg-purple-100 text-[#6b5b8a]'}`}
                                    >
                                        View Application Status
                                    </button>
                                )}
                            </motion.div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Notification Toast */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className={`fixed bottom-8 right-8 z-[200] px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 font-bold backdrop-blur-xl ${notification.type === 'success'
                            ? 'bg-green-500/10 border-green-500/20 text-green-400'
                            : 'bg-red-500/10 border-red-500/20 text-red-400'
                            }`}
                    >
                        {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                        {notification.message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const InfoChip = ({ icon, label, color, isDark }: any) => {
    const colors: Record<string, string> = {
        emerald: isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-200',
        blue: isDark ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-600 border-blue-200',
        purple: isDark ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-purple-50 text-purple-600 border-purple-200',
        amber: isDark ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-50 text-amber-600 border-amber-200',
    };
    return (
        <span className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border ${colors[color]}`}>
            {icon} {label}
        </span>
    );
};

const EligibilityRow = ({ label, value, isDark }: any) => (
    <div className={`flex items-center justify-between p-4 rounded-2xl ${isDark ? 'bg-white/[0.03] border border-white/5' : 'bg-purple-50/50 border border-purple-100'}`}>
        <span className={`text-sm font-medium ${isDark ? 'text-white/60' : 'text-[#6b5b8a]'}`}>{label}</span>
        <span className="text-sm font-bold">{value}</span>
    </div>
);

const ScheduleCard = ({ label, value, color, isDark }: any) => (
    <div className={`p-4 rounded-2xl text-center ${isDark ? 'bg-white/[0.03] border border-white/5' : 'bg-purple-50/50 border border-purple-100'}`}>
        <div className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isDark ? 'text-white/30' : 'text-[#6b5b8a]'}`}>{label}</div>
        <div className={`text-sm font-bold ${color || (isDark ? 'text-white' : 'text-[#2d1b4e]')}`}>{value}</div>
    </div>
);

export default DriveDetails;
