import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { useTheme } from '../../context/ThemeContext';
import {
    LayoutDashboard,
    Briefcase,
    PieChart,
    MessageSquare,
    User,
    BookOpen,
    LogOut,
    CheckSquare,
    GraduationCap
} from 'lucide-react';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useUser();
    const { isDark } = useTheme();

    const isActive = (path: string) => {
        if (path === '/hr' || path === '/tpo' || path === '/dashboard' || path === '/alumni') {
            return location.pathname === path;
        }
        return location.pathname.startsWith(path);
    };

    // Get home route based on role
    const getHomeRoute = () => {
        switch (user?.role) {
            case 'TPO': return '/tpo';
            case 'ALUMNI': return '/alumni';
            case 'HR': return '/hr';
            case 'ADMIN': return '/admin/drives';
            default: return '/dashboard';
        }
    };

    // Role-specific navigation items
    const getNavItems = () => {
        switch (user?.role) {
            case 'TPO':
                return [
                    { icon: <LayoutDashboard size={22} />, path: '/tpo', title: 'Dashboard' },
                    { icon: <Briefcase size={22} />, path: '/admin/drives', title: 'Manage Drives' },
                    { icon: <PieChart size={22} />, path: '/analytics', title: 'Analytics' },
                    { icon: <User size={22} />, path: '/profile', title: 'Profile' },
                ];
            case 'ALUMNI':
                return [
                    { icon: <LayoutDashboard size={22} />, path: '/alumni', title: 'Dashboard' },
                    { icon: <BookOpen size={22} />, path: '/questions', title: 'Questions' },
                    { icon: <MessageSquare size={22} />, path: '/chat', title: 'Messages' },
                    { icon: <User size={22} />, path: '/profile', title: 'Profile' },
                ];
            case 'HR':
                return [
                    { icon: <LayoutDashboard size={22} />, path: '/hr', title: 'Dashboard' },
                    { icon: <Briefcase size={22} />, path: '/hr/jobs', title: 'Job Listings' },
                    { icon: <User size={22} />, path: '/profile', title: 'Profile' },
                ];
            case 'ADMIN':
                return [
                    { icon: <Briefcase size={22} />, path: '/admin/drives', title: 'Drives' },
                    { icon: <PieChart size={22} />, path: '/analytics', title: 'Analytics' },
                    { icon: <User size={22} />, path: '/profile', title: 'Profile' },
                ];
            default: // STUDENT
                return [
                    { icon: <LayoutDashboard size={22} />, path: '/dashboard', title: 'Dashboard' },
                    { icon: <Briefcase size={22} />, path: '/placements', title: 'Placements' },
                    { icon: <CheckSquare size={22} />, path: '/applications', title: 'Applications' },
                    { icon: <GraduationCap size={22} />, path: '/improvements', title: 'Skill Recovery' },
                    { icon: <BookOpen size={22} />, path: '/questions', title: 'Questions' },
                    { icon: <MessageSquare size={22} />, path: '/chat', title: 'Chat' },
                    { icon: <User size={22} />, path: '/profile', title: 'Profile' },
                ];
        }
    };

    return (
        <aside className={`w-20 backdrop-blur-xl border-r flex flex-col items-center py-8 fixed h-full z-[100] shadow-2xl ${isDark ? 'bg-[#0a0a0f]/80 border-white/10' : 'bg-white/80 border-purple-200/30'}`}>
            <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center p-1 cursor-pointer hover:scale-110 active:scale-95 transition-all overflow-hidden mb-12 ${isDark ? 'bg-[#12121a] border-white/10' : 'bg-purple-50 border-purple-200/40'}`}
                onClick={() => navigate(getHomeRoute())}
            >
                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <nav className="flex flex-col gap-6 flex-1">
                {getNavItems().map((item) => (
                    <NavItem
                        key={item.path}
                        icon={item.icon}
                        active={isActive(item.path)}
                        title={item.title}
                        onClick={() => navigate(item.path)}
                        isDark={isDark}
                    />
                ))}
            </nav>
            <button
                onClick={logout}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all mb-4 group relative ${isDark ? 'text-white/20 hover:bg-red-500/10' : 'text-[#9d90b8] hover:bg-red-50'} hover:text-red-500`}
                title="Logout"
            >
                <LogOut size={22} />
                <div className="absolute left-full ml-4 px-3 py-2 bg-red-500 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap">
                    Sign Out
                </div>
            </button>
        </aside>
    );
};

const NavItem = ({ icon, active = false, title, onClick, isDark = true }: { icon: React.ReactNode, active?: boolean, title: string, onClick?: () => void, isDark?: boolean }) => (
    <div
        onClick={onClick}
        className={`w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer transition-all group relative ${active
            ? 'bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] text-white shadow-lg shadow-purple-500/30'
            : isDark ? 'text-white/30 hover:bg-white/5 hover:text-white' : 'text-[#9d90b8] hover:bg-purple-100/50 hover:text-[#4a1d96]'}`}
    >
        {icon}
        <div className={`absolute left-full ml-4 px-3 py-2 backdrop-blur-md border text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-[200] ${isDark ? 'bg-white/10 border-white/10 text-white' : 'bg-white border-purple-200/40 text-[#2d1b4e] shadow-lg shadow-purple-200/20'} ${active ? (isDark ? 'bg-purple-500/20' : 'bg-purple-50') : ''}`}>
            {title}
        </div>
        {active && (
            <div className={`absolute left-0 w-1 h-6 rounded-r-full ${isDark ? 'bg-white' : 'bg-purple-500'}`}></div>
        )}
    </div>
);

export default Sidebar;
