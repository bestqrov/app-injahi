'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Button from '@/components/Button';
import {
    PlusCircle,
    Edit,
    Trash2,
    Users,
    BookCopy,
    Search,
    MessageSquare,
    User as UserIcon,
    Link as LinkIcon,
    GraduationCap,
} from 'lucide-react';

// Types
interface Group {
    id: string;
    name: string;
    subject: string;
    niveau: string;
    teacherName?: string;
    whatsappGroup?: string;
    room?: string;
    studentIds: string[];
}

interface Student {
    id: string;
    name: string;
    surname: string;
    schoolLevel?: string;
}

interface Professor {
    id: string;
    name: string;
    niveauxScolaires: string[];
    subjects: string[];
}

const NIVEAUX_SCOLAIRE = [
    { key: 'primaire', nameKey: 'Primaire' },
    { key: 'college', nameKey: 'Collège' },
    { key: 'lycee', nameKey: 'Lycée' },
];

const SUBJECTS = [
    'Mathématiques',
    'Physique',
    'Chimie',
    'SVT',
    'Français',
    'Anglais',
    'Arabe',
    'Histoire-Géo',
    'Philosophie',
    'Informatique'
];

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string; }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
            </div>
            <div className={`p-3 rounded-xl ${color} text-white shadow-lg`}>
                {icon}
            </div>
        </div>
    </div>
);

export default function GroupsPage() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [professors, setProfessors] = useState<Professor[]>([]);
    const [salles, setSalles] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState<Group | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [niveauFilter, setNiveauFilter] = useState('all');
    const [subjectFilter, setSubjectFilter] = useState('all');

    const initialFormData = {
        name: '',
        subject: '',
        niveau: '',
        teacherName: '',
        whatsappGroup: '',
        room: '',
        studentIds: [] as string[],
    };
    const [formData, setFormData] = useState<Partial<Group>>(initialFormData);

    // Load data
    // Load data
    useEffect(() => {
        const storedGroups = localStorage.getItem('groups');
        if (storedGroups) {
            setGroups(JSON.parse(storedGroups));
        }

        const storedProfessors = localStorage.getItem('professors');
        if (storedProfessors) {
            setProfessors(JSON.parse(storedProfessors));
        }

        const storedSalles = localStorage.getItem('rooms');
        if (storedSalles) {
            setSalles(JSON.parse(storedSalles));
        }

        // Load students from API
        loadStudents();
    }, []);

    const loadStudents = async () => {
        try {
            const response = await fetch('/api/students');
            if (response.ok) {
                const data = await response.json();
                setStudents(data.data || []);
            }
        } catch (error) {
            console.error('Failed to load students:', error);
        }
    };

    const saveGroups = (newGroups: Group[]) => {
        setGroups(newGroups);
        localStorage.setItem('groups', JSON.stringify(newGroups));
    };

    const filteredGroups = useMemo(() => {
        return groups.filter(group => {
            const niveauMatch = niveauFilter === 'all' || group.niveau === niveauFilter;
            const subjectMatch = subjectFilter === 'all' || group.subject === subjectFilter;
            const searchMatch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                group.subject.toLowerCase().includes(searchTerm.toLowerCase());
            return niveauMatch && subjectMatch && searchMatch;
        });
    }, [groups, niveauFilter, subjectFilter, searchTerm]);

    const handleOpenModal = (group: Group | null) => {
        setEditingGroup(group);
        if (group) {
            setFormData({ ...group });
        } else {
            setFormData(initialFormData);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingGroup(null);
        setFormData(initialFormData);
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const groupData: Group = {
            id: editingGroup ? editingGroup.id : Date.now().toString(),
            name: formData.name || '',
            subject: formData.subject || '',
            niveau: formData.niveau || '',
            teacherName: formData.teacherName || '',
            whatsappGroup: formData.whatsappGroup || '',
            room: formData.room || '',
            studentIds: formData.studentIds || [],
        };

        if (editingGroup) {
            saveGroups(groups.map(g => g.id === editingGroup.id ? groupData : g));
        } else {
            saveGroups([...groups, groupData]);
        }
        handleCloseModal();
    };

    const handleDelete = (group: Group) => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le groupe "${group.name}"?`)) {
            saveGroups(groups.filter(g => g.id !== group.id));
        }
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Filter professors by selected niveau
    const filteredProfessors = useMemo(() => {
        if (!formData.niveau) return [];
        return professors.filter(prof =>
            prof.niveauxScolaires.includes(formData.niveau || '')
        );
    }, [professors, formData.niveau]);

    const totalStudents = useMemo(() => {
        return groups.reduce((acc, group) => acc + group.studentIds.length, 0);
    }, [groups]);

    return (
        <div className="min-h-screen bg-gray-50/50 p-6 space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Gestion des Groupes</h1>
                    <p className="text-gray-500 mt-1">Organisez vos étudiants en groupes par matière et niveau</p>
                </div>
                <Button
                    onClick={() => handleOpenModal(null)}
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20"
                >
                    <PlusCircle size={18} className="mr-2" /> Nouveau Groupe
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Groupes"
                    value={groups.length}
                    icon={<Users size={24} />}
                    color="bg-blue-500"
                />
                <StatCard
                    title="Total Étudiants"
                    value={totalStudents}
                    icon={<GraduationCap size={24} />}
                    color="bg-indigo-500"
                />
                <StatCard
                    title="Matières"
                    value={new Set(groups.map(g => g.subject)).size}
                    icon={<BookCopy size={24} />}
                    color="bg-emerald-500"
                />
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher un groupe..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <select
                        value={niveauFilter}
                        onChange={e => setNiveauFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                    >
                        <option value="all">Tous les niveaux</option>
                        {NIVEAUX_SCOLAIRE.map(n => (
                            <option key={n.key} value={n.key}>{n.nameKey}</option>
                        ))}
                    </select>
                    <select
                        value={subjectFilter}
                        onChange={e => setSubjectFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                    >
                        <option value="all">Toutes les matières</option>
                        {SUBJECTS.map(subject => (
                            <option key={subject} value={subject}>{subject}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Groups Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredGroups.map(group => (
                    <div
                        key={group.id}
                        className="group bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                    >
                        <div className="p-6 flex-grow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                                        {group.name}
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-1">{group.subject}</p>
                                </div>
                                <div className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-100">
                                    {NIVEAUX_SCOLAIRE.find(n => n.key === group.niveau)?.nameKey || group.niveau}
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                                {group.teacherName && (
                                    <p className="flex items-center gap-2 text-sm text-gray-600">
                                        <UserIcon size={14} className="text-gray-400" />
                                        <strong className="font-medium">Professeur:</strong> {group.teacherName}
                                    </p>
                                )}
                                <p className="flex items-center gap-2 text-sm text-gray-600">
                                    <Users size={14} className="text-gray-400" />
                                    <strong className="font-medium">Étudiants:</strong> {group.studentIds.length}
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50/50 px-4 py-3 border-t border-gray-100 flex justify-end gap-2">
                            {group.whatsappGroup && (
                                <a
                                    href={group.whatsappGroup}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                    title="WhatsApp"
                                >
                                    <MessageSquare size={18} />
                                </a>
                            )}
                            <button
                                onClick={() => handleOpenModal(group)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Modifier"
                            >
                                <Edit size={18} />
                            </button>
                            <button
                                onClick={() => handleDelete(group)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Supprimer"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredGroups.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <Users size={64} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">Aucun groupe trouvé</h3>
                    <p className="text-gray-500 mt-1">Créez votre premier groupe pour commencer</p>
                </div>
            )}

            {/* Custom Colorful Modal */}


            {/* Custom Colorful Modal */}
            {
                isModalOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) handleCloseModal();
                        }}
                    >
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
                            {/* Blue Gradient Header */}
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-white">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                            <Users size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold">
                                                {editingGroup ? 'Modifier le groupe' : 'Nouveau groupe'}
                                            </h2>
                                            <p className="text-blue-100 text-sm mt-0.5">
                                                {editingGroup ? 'Mettez à jour les informations du groupe' : 'Créez un nouveau groupe d\'étudiants'}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCloseModal}
                                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Form Content */}
                            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto">
                                <div className="p-6 space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Group Name */}
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                                <div className="p-1.5 bg-purple-100 text-purple-600 rounded-lg">
                                                    <Users size={16} />
                                                </div>
                                                Nom du groupe *
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name || ''}
                                                onChange={handleFormChange}
                                                required
                                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all"
                                                placeholder="Ex: Groupe A - Maths"
                                            />
                                        </div>

                                        {/* Subject */}
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                                <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg">
                                                    <BookCopy size={16} />
                                                </div>
                                                Matière *
                                            </label>
                                            <select
                                                name="subject"
                                                value={formData.subject || ''}
                                                onChange={handleFormChange}
                                                required
                                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                            >
                                                <option value="">Sélectionner une matière</option>
                                                {SUBJECTS.map(subject => (
                                                    <option key={subject} value={subject}>{subject}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Niveau */}
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                                <div className="p-1.5 bg-blue-100 text-blue-600 rounded-lg">
                                                    <GraduationCap size={16} />
                                                </div>
                                                Niveau *
                                            </label>
                                            <select
                                                name="niveau"
                                                value={formData.niveau || ''}
                                                onChange={handleFormChange}
                                                required
                                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                            >
                                                <option value="">Sélectionner un niveau</option>
                                                {NIVEAUX_SCOLAIRE.map(n => (
                                                    <option key={n.key} value={n.key}>{n.nameKey}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Teacher */}
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                                <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg">
                                                    <UserIcon size={16} />
                                                </div>
                                                Professeur
                                            </label>
                                            <select
                                                name="teacherName"
                                                value={formData.teacherName || ''}
                                                onChange={handleFormChange}
                                                disabled={!formData.niveau}
                                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            >
                                                <option value="">
                                                    {!formData.niveau ? 'Sélectionner un niveau d\'abord' : 'Sélectionner un professeur'}
                                                </option>
                                                {filteredProfessors.map(prof => (
                                                    <option key={prof.id} value={prof.name}>{prof.name}</option>
                                                ))}
                                            </select>
                                            {formData.niveau && filteredProfessors.length === 0 && (
                                                <p className="text-xs text-amber-600 mt-1">
                                                    Aucun professeur disponible pour ce niveau
                                                </p>
                                            )}
                                        </div>

                                        {/* Room/Salle */}
                                        <div>
                                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                                <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                </div>
                                                Salle
                                            </label>
                                            <select
                                                name="room"
                                                value={formData.room || ''}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                            >
                                                <option value="">Sélectionner une salle</option>
                                                {salles.map(salle => (
                                                    <option key={salle.id} value={salle.name}>
                                                        {salle.name} - {salle.type}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* WhatsApp Link */}
                                        <div className="md:col-span-2">
                                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                                <div className="p-1.5 bg-green-100 text-green-600 rounded-lg">
                                                    <MessageSquare size={16} />
                                                </div>
                                                Lien WhatsApp
                                            </label>
                                            <div className="relative">
                                                <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                                <input
                                                    type="url"
                                                    name="whatsappGroup"
                                                    value={formData.whatsappGroup || ''}
                                                    onChange={handleFormChange}
                                                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                                                    placeholder="https://chat.whatsapp.com/..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                                    <Button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                                    >
                                        Annuler
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-600/20"
                                    >
                                        <PlusCircle size={18} className="mr-2" />
                                        Enregistrer
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
