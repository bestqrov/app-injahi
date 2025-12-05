'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  FileText,
  DollarSign,
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Building,
  Calendar
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface SidebarProps {
  currentPath: string;
  role?: 'ADMIN' | 'SECRETARY';
}

export function Sidebar({ currentPath, role = 'ADMIN' }: SidebarProps) {
  const router = useRouter();
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [schoolName, setSchoolName] = useState('Enovazone Acadimeca');
  const [directorName, setDirectorName] = useState('');
  const [adminName, setAdminName] = useState('Utilisateur');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const loadSchoolProfile = () => {
      const savedProfile = localStorage.getItem('school-profile');
      if (savedProfile) {
        try {
          const profile = JSON.parse(savedProfile);
          if (profile.logoUrl) setSchoolLogo(profile.logoUrl);
          if (profile.logo) setSchoolLogo(profile.logo);
          if (profile.schoolName) setSchoolName(profile.schoolName);
          if (profile.director) setDirectorName(profile.director);
        } catch (error) {
          console.error('Failed to parse school profile:', error);
        }
      }

      // Load admin user info
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          if (payload.name) setAdminName(payload.name);
        } catch (error) {
          console.error('Failed to parse token:', error);
        }
      }
    };

    loadSchoolProfile();
    window.addEventListener('school-profile-updated', loadSchoolProfile);

    return () => {
      window.removeEventListener('school-profile-updated', loadSchoolProfile);
    };
  }, []);

  const toggleMenu = (menu: string) => {
    setExpandedMenus(prev =>
      prev.includes(menu)
        ? prev.filter(m => m !== menu)
        : [...prev, menu]
    );
  };

  const adminMenuItems = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      path: '/admin',
      color: 'text-yellow-400'
    },
    {
      id: 'soutien',
      label: 'Soutien Scolaire',
      icon: GraduationCap,
      submenu: [
        { label: 'Etat Soutien', path: '/admin/soutien-scolaire' },
        { label: 'Students', path: '/admin/students' },
        { label: 'Inscriptions', path: '/admin/inscriptions' },
        { label: 'Groups', path: '/admin/groups' },
      ]
    },
    {
      id: 'formation',
      label: 'Formation Pro',
      icon: FileText,
      submenu: [
        { label: 'Etat Formation', path: '/admin/formation-pro' },
        { label: 'Nouvelle Inscription', path: '/admin/formation-pro/inscription' },
        { label: 'Nouvelle Formation', path: '/admin/formation-pro/new' },
      ]
    },
    {
      id: 'presence',
      label: 'Présence',
      icon: Calendar,
      path: '/admin/presence'
    },
    {
      id: 'personnel',
      label: 'Personnel',
      icon: Users,
      submenu: [
        { label: 'Secrétaire', path: '/admin/secretaire' },
        { label: 'Professeur', path: '/admin/professeur' },
      ]
    },
    {
      id: 'finance',
      label: 'Finance',
      icon: DollarSign,
      submenu: [
        { label: 'Paiements', path: '/admin/finance/paiements' },
        { label: 'Transactions', path: '/admin/finance/transactions' },
        { label: 'Prix', path: '/admin/finance/prix' },
      ]
    },
    {
      id: 'recus',
      label: 'Reçus',
      icon: FileText,
      path: '/admin/finance/recu',
      color: 'text-green-400'
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: FileText,
      path: '/admin/documents'
    },
    {
      id: 'salles',
      label: 'Salles',
      icon: Building,
      path: '/admin/finance/salles'
    },
    {
      id: 'settings',
      label: 'Paramètres',
      icon: Settings,
      path: '/admin/settings'
    }
  ];

  const secretaryMenuItems = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      path: '/secretary',
      color: 'text-yellow-400'
    },
    {
      id: 'soutien',
      label: 'Soutien Scolaire',
      icon: GraduationCap,
      submenu: [
        { label: 'Inscriptions', path: '/secretary/inscriptions' },
      ]
    },
    {
      id: 'formation',
      label: 'Formation Pro',
      icon: FileText,
      path: '/secretary/formation-pro'
    },
    {
      id: 'recus',
      label: 'Reçus',
      icon: FileText,
      path: '/secretary/recus',
      color: 'text-green-400'
    }
  ];

  const menuItems = role === 'ADMIN' ? adminMenuItems : secretaryMenuItems;

  const handleNavigation = (path: string) => {
    router.push(path);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Menu Toggle Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl transition-shadow"
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white
        flex flex-col shadow-2xl
        transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            {schoolLogo ? (
              <div className="w-10 h-10 bg-white rounded-lg p-1 flex items-center justify-center overflow-hidden">
                <img src={schoolLogo} alt="Logo" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
                <GraduationCap size={24} className="text-white" />
              </div>
            )}
            <div>
              <h1 className="font-bold text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                {schoolName}
              </h1>
              {directorName && (
                <p className="text-xs text-gray-400 font-medium">Directeur: {directorName}</p>
              )}
              <p className="text-xs text-blue-300 font-medium mt-0.5">{adminName}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-3">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.id}>
                {item.submenu ? (
                  <>
                    <button
                      onClick={() => toggleMenu(item.id)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </div>
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${expandedMenus.includes(item.id) ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {expandedMenus.includes(item.id) && (
                      <ul className="mt-2 ml-4 space-y-1">
                        {item.submenu.map((sub) => (
                          <li key={sub.path}>
                            <button
                              onClick={() => handleNavigation(sub.path)}
                              className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-colors ${currentPath === sub.path
                                ? 'bg-gray-700 text-white font-medium'
                                : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                                }`}
                            >
                              {sub.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => handleNavigation(item.path!)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentPath === item.path
                      ? 'bg-gray-700 text-white'
                      : 'hover:bg-gray-700/50'
                      }`}
                  >
                    <item.icon size={20} className={item.color} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-600/20 text-red-400 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
