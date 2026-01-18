import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Boxes, 
  LogOut, 
  Settings, 
  Shield, 
  ChevronDown 
} from 'lucide-react';
import { APP_NAME } from '../constants';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  navigation?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Left Side: Logo + Navigation */}
          <div className="flex items-center gap-8">
            <div 
              className="flex items-center space-x-2 cursor-pointer group" 
              onClick={() => navigate('/projects')}
            >
               <div className="bg-brand-500/10 p-1.5 rounded-lg border border-brand-500/20 group-hover:border-brand-500/50 transition-colors">
                 <Boxes className="w-5 h-5 text-brand-500 group-hover:text-brand-400" />
               </div>
               <span className="text-xl font-bold text-white tracking-tight group-hover:text-brand-100 transition-colors">{APP_NAME}</span>
            </div>
            
            {navigation && (
              <div className="hidden sm:flex sm:space-x-8">
                {navigation}
              </div>
            )}
          </div>

          {/* Right Side: Notifications + User Profile */}
          <div className="flex items-center gap-4">
            <button className="text-slate-400 hover:text-white transition-colors relative p-2 hover:bg-slate-800 rounded-lg">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-brand-500 ring-2 ring-slate-900 shadow-[0_0_8px_rgba(142,36,255,0.8)]" />
            </button>

            <div className="h-8 w-px bg-slate-800" />

            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 hover:bg-slate-800/50 p-1.5 pr-3 rounded-xl transition-all border border-transparent hover:border-slate-800"
              >
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-600 to-purple-800 flex items-center justify-center text-white font-bold border border-slate-700 shadow-sm">
                  {user?.name ? user.name.substring(0,2).toUpperCase() : 'US'}
                </div>
                <div className="hidden md:flex flex-col items-start text-left">
                  <span className="text-sm font-semibold text-white leading-none">{user?.name}</span>
                  <span className="text-xs text-slate-400 mt-1 leading-none">{user?.email}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-1">
                    <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                      <Settings className="w-4 h-4" />
                      Configurações
                    </button>
                    <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                      <Shield className="w-4 h-4" />
                      Segurança
                    </button>
                    <div className="my-1 border-t border-slate-800" />
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sair
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </nav>
  );
};