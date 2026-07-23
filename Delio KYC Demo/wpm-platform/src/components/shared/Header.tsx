import { Bell, HelpCircle, Bookmark, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function Header() {
  const { userRole, setUserRole, user } = useApp();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        {/* Role Toggle */}
        <div className="flex items-center bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setUserRole('gp')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              userRole === 'gp'
                ? 'bg-wpm-primary text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            GP View
          </button>
          <button
            onClick={() => setUserRole('lp')}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              userRole === 'lp'
                ? 'bg-wpm-primary text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            LP View
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {userRole === 'lp' && (
          <button className="text-sm text-wpm-primary hover:text-wpm-dark">
            Change Account
          </button>
        )}

        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
          <Plus className="w-5 h-5" />
        </button>

        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
          <Bookmark className="w-5 h-5" />
        </button>

        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
          <HelpCircle className="w-5 h-5" />
        </button>

        <div className="w-9 h-9 rounded-full bg-wpm-primary text-white flex items-center justify-center font-medium text-sm">
          {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
      </div>
    </header>
  );
}
