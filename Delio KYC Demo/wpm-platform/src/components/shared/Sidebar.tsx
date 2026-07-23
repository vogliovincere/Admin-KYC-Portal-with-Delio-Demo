import { NavLink } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  FileText,
  Clock,
  Folder,
  Settings,
  Users,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  PenTool,
  FileCheck,
  Building2,
  ArrowLeftRight,
  BookOpen,
  PieChart,
  Users2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
}

const gpNavItems: NavItem[] = [
  { icon: <Home className="w-5 h-5" />, label: 'Home', path: '/' },
  { icon: <LayoutGrid className="w-5 h-5" />, label: 'Manage Opportunities', path: '/manage-opportunities' },
  { icon: <FileText className="w-5 h-5" />, label: 'All Transactions', path: '/transactions' },
  { icon: <ArrowLeftRight className="w-5 h-5" />, label: 'Reconciliation', path: '/reconciliation' },
  { icon: <Folder className="w-5 h-5" />, label: 'Documents', path: '/documents' },
  { icon: <Clock className="w-5 h-5" />, label: 'Activity', path: '/activity' },
  { icon: <Lightbulb className="w-5 h-5" />, label: 'Insights & Events', path: '/insights' },
  { icon: <Building2 className="w-5 h-5" />, label: 'Organisation', path: '/organisation' },
  { icon: <FileCheck className="w-5 h-5" />, label: 'Compliance', path: '/compliance' },
  { icon: <PenTool className="w-5 h-5" />, label: 'Branding', path: '/branding' },
  { icon: <Users className="w-5 h-5" />, label: 'User Management', path: '/users' },
  { icon: <Settings className="w-5 h-5" />, label: 'Settings', path: '/settings' },
];

const lpNavItems: NavItem[] = [
  { icon: <Home className="w-5 h-5" />, label: 'Home', path: '/' },
  { icon: <LayoutGrid className="w-5 h-5" />, label: 'Explore Opportunities', path: '/explore' },
  { icon: <FileText className="w-5 h-5" />, label: 'All Transactions', path: '/lp-transactions' },
  { icon: <Lightbulb className="w-5 h-5" />, label: 'Insights & Events', path: '/insights' },
  { icon: <Folder className="w-5 h-5" />, label: 'My Documents', path: '/documents' },
  { icon: <BookOpen className="w-5 h-5" />, label: 'User Guides', path: '/guides' },
  { icon: <PieChart className="w-5 h-5" />, label: 'Portfolio', path: '/portfolio' },
  { icon: <Users2 className="w-5 h-5" />, label: 'Communities', path: '/communities' },
];

export function Sidebar() {
  const { userRole, sidebarCollapsed, setSidebarCollapsed } = useApp();
  const navItems = userRole === 'gp' ? gpNavItems : lpNavItems;

  return (
    <aside
      className={`bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="p-1 text-gray-500 hover:text-gray-700"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
        {!sidebarCollapsed && (
          <div className="flex items-center">
            <span className="text-2xl font-serif text-wpm-primary tracking-tight">WPM</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-wpm-light text-wpm-primary'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } ${sidebarCollapsed ? 'justify-center' : ''}`
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                {item.icon}
                {!sidebarCollapsed && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User badge at bottom */}
      {!sidebarCollapsed && (
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-wpm-secondary text-white flex items-center justify-center text-xs font-medium">
              DB
            </div>
            <span className="text-xs text-gray-500">Demo Mode</span>
          </div>
        </div>
      )}
    </aside>
  );
}
