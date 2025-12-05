'use client';

import { useState, useEffect } from 'react';
import { Sun, Moon, Cloud, Bell, Search, Menu } from 'lucide-react';
import axios from 'axios';

export default function TopBar() {
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [weather, setWeather] = useState({ temp: 24, condition: 'Ensoleillé', location: 'Ouarzazate' });
    const [adminName, setAdminName] = useState('abdessamad');
    const [adminRole, setAdminRole] = useState('Administrateur');

    // Load theme and user info from localStorage
    useEffect(() => {
        const savedTheme = localStorage.getItem('app-theme') as 'light' | 'dark';
        if (savedTheme) {
            setTheme(savedTheme);
            document.documentElement.classList.toggle('dark', savedTheme === 'dark');
        }

        // Load user info from token
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                if (payload.name) {
                    setAdminName(payload.name);
                }
                if (payload.role) {
                    setAdminRole(payload.role === 'ADMIN' ? 'Administrateur' : 'Secrétaire');
                }
            } catch (error) {
                console.error('Failed to parse token:', error);
            }
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        localStorage.setItem('app-theme', newTheme);
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
    };

    return (
        <header className="h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 fixed top-0 right-0 left-64 z-20 px-6 flex items-center justify-between transition-all duration-300">
            {/* Left: Search or Breadcrumbs */}
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher..."
                        className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 w-64 transition-all dark:text-white dark:placeholder-gray-400"
                    />
                </div>
            </div>

            {/* Right: Actions & Profile */}
            <div className="flex items-center gap-6">
                {/* Weather Widget */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
                    <Cloud size={16} />
                    <span>{weather.location}</span>
                    <span className="w-1 h-1 bg-blue-400 rounded-full"></span>
                    <span>{weather.temp}°C</span>
                </div>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                    title={theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair'}
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>

                {/* Notifications */}
                <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>
                </button>

                {/* Vertical Divider */}
                <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>

                {/* Admin Profile */}
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200 leading-none">{adminName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{adminRole}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 p-0.5 cursor-pointer">
                        <div className="w-full h-full rounded-full bg-white dark:bg-gray-800 p-0.5">
                            <img
                                src="https://ui-avatars.com/api/?name=Admin+User&background=random"
                                alt="Admin"
                                className="w-full h-full rounded-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
