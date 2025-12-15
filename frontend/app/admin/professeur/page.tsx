'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Button from '@/components/Button';
import {
    PlusCircle,
    Edit,
    Trash2,
    Upload,
    User as UserIcon,
    Linkedin,
    Twitter,
    Facebook,
    MessageSquare,
    Search,
    Briefcase,
    Mail,
    Phone,
    Eye,
    EyeOff,
    GraduationCap
} from 'lucide-react';

// Types
interface Professor {
    id: string;
    name: string;
    email: string;
    password: string;
    phone?: string;
    cin?: string;
    dob?: string;
    gender: 'Male' | 'Female' | 'Other';
    picture?: string;
    niveauxScolaires: string[];
    subjects: string[];
    status: 'Active' | 'Inactive';
    socialMedia?: {
        linkedin?: string;
        twitter?: string;
        facebook?: string;
        whatsapp?: string;
    };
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

export default function ProfesseurPage() {
    const [professors, setProfessors] = useState<Professor[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProfessor, setEditingProfessor] = useState<Professor | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [professorToDelete, setProfessorToDelete] = useState<Professor | null>(null);

    const initialFormData = {
        name: '',
        email: '',
        password: '',
        phone: '',
        cin: '',
        dob: '',
        gender: 'Male' as 'Male' | 'Female' | 'Other',
        picture: '',
        niveauxScolaires: [] as string[],
        subjects: [] as string[],
        status: 'Active' as 'Active' | 'Inactive',
        socialMedia: {
            linkedin: '',
            twitter: '',
            facebook: '',
            whatsapp: ''
        }
    };

    const [formData, setFormData] = useState<Partial<Professor>>(initialFormData);

    const MAX_PROFESSORS = 20;

    // Load data
    useEffect(() => {
        const storedProfessors = localStorage.getItem('professors');
        if (storedProfessors) {
            setProfessors(JSON.parse(storedProfessors));
        }
    }, []);

    const saveProfessors = (newProfessors: Professor[]) => {
        setProfessors(newProfessors);
        localStorage.setItem('professors', JSON.stringify(newProfessors));
    };

    const canAddProfessor = useMemo(() => professors.length < MAX_PROFESSORS, [professors]);

    const activeProfessors = useMemo(() => professors.filter(p => p.status === 'Active'), [professors]);

    const filteredProfessors = useMemo(() => {
        return professors.filter(professor => {
            return professor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                professor.email.toLowerCase().includes(searchTerm.toLowerCase());
        });
    }, [professors, searchTerm]);

    const derivedEmail = useMemo(() => {
        if (!editingProfessor && formData.name) {
            const nameIdentifier = formData.name.toLowerCase().replace(/\s+/g, '');
            return `${nameIdentifier}@arwaeduc.edu`;
        }
        return formData.email || '';
    }, [formData.name, formData.email, editingProfessor]);

    const derivedPassword = useMemo(() => {
        if (!editingProfessor && formData.name) {
            const nameIdentifier = formData.name.toLowerCase().replace(/\s+/g, '');
            return `${nameIdentifier}2026@@`;
        }
        return '';
    }, [formData.name, editingProfessor]);

    const handleOpenModal = (professor: Professor | null) => {
        setEditingProfessor(professor);
        if (professor) {
            setFormData({ ...professor });
            setImagePreview(professor.picture || null);
        } else {
            setFormData(initialFormData);
            setImagePreview(null);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProfessor(null);
        setFormData(initialFormData);
        setImagePreview(null);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSocialMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            socialMedia: {
                ...prev.socialMedia,
                [name]: value,
            }
        }));
    };

    const handleNiveauChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        const currentNiveaux = formData.niveauxScolaires || [];
        const newNiveaux = checked
            ? [...currentNiveaux, value]
            : currentNiveaux.filter(n => n !== value);
        setFormData(prev => ({ ...prev, niveauxScolaires: newNiveaux }));
    };

    const handleSubjectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        const currentSubjects = formData.subjects || [];
        const newSubjects = checked
            ? [...currentSubjects, value]
            : currentSubjects.filter(s => s !== value);
        setFormData(prev => ({ ...prev, subjects: newSubjects }));
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingProfessor && !canAddProfessor) {
            alert(`Limite atteinte: Vous ne pouvez ajouter que ${MAX_PROFESSORS} professeurs maximum.`);
            return;
        }

        const professorData: Professor = {
            id: editingProfessor ? editingProfessor.id : Date.now().toString(),
            name: formData.name || '',
            email: editingProfessor ? (formData.email || '') : derivedEmail,
            password: editingProfessor ? (formData.password || editingProfessor.password) : derivedPassword,
            phone: formData.phone || '',
            cin: formData.cin || '',
            dob: formData.dob || '',
            gender: formData.gender || 'Male',
            picture: imagePreview || 'https://placehold.co/100x100/CCCCCC/FFFFFF/png?text=No+Image',
            niveauxScolaires: formData.niveauxScolaires || [],
            subjects: formData.subjects || [],
            status: formData.status || 'Active',
            socialMedia: formData.socialMedia || {}
        };

        if (editingProfessor) {
            saveProfessors(professors.map(p => p.id === editingProfessor.id ? professorData : p));
        } else {
            saveProfessors([...professors, professorData]);
        }
        handleCloseModal();
    };

    const openDeleteConfirmation = (professor: Professor) => {
        setProfessorToDelete(professor);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (professorToDelete) {
            saveProfessors(professors.filter(p => p.id !== professorToDelete.id));
        }
        setIsDeleteModalOpen(false);
        setProfessorToDelete(null);
    };

    return (
        <div className="min-h-screen bg-gray-50/50 p-6 space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Gestion des Professeurs</h1>
                    <p className="text-gray-500 mt-1">Gérez votre équipe pédagogique (Max: {MAX_PROFESSORS} professeurs)</p>
                </div>
                <Button
                    onClick={() => handleOpenModal(null)}
                    disabled={!canAddProfessor}
                    className={`${canAddProfessor ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'} text-white shadow-lg shadow-blue-600/20`}
                >
                    <PlusCircle size={18} className="mr-2" /> Ajouter Professeur
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Professeurs"
                    value={`${professors.length}/${MAX_PROFESSORS}`}
                    icon={<GraduationCap size={24} />}
                    color="bg-blue-500"
                />
                <StatCard
                    title="Professeurs Actifs"
                    value={activeProfessors.length}
                    icon={<UserIcon size={24} />}
                    color="bg-green-500"
                />
                <StatCard
                    title="Places Restantes"
                    value={MAX_PROFESSORS - professors.length}
                    icon={<Briefcase size={24} />}
                    color="bg-indigo-500"
                />
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou email..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                    />
                </div>
            </div>

            {/* Professors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProfessors.map(professor => (
                    <div
                        key={professor.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                    >
                        <div className="p-6 flex-grow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={professor.picture}
                                        alt={professor.name}
                                        className="w-16 h-16 rounded-full object-cover border-4 border-gray-200"
                                    />
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900">{professor.name}</h3>
                                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${professor.status === 'Active'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                            }`}>
                                            {professor.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-100 space-y-3 text-sm">
                                <p className="flex items-center gap-2 text-gray-600">
                                    <Mail size={14} className="text-gray-400" />
                                    {professor.email}
                                </p>
                                {professor.phone && (
                                    <p className="flex items-center gap-2 text-gray-600">
                                        <Phone size={14} className="text-gray-400" />
                                        {professor.phone}
                                    </p>
                                )}
                                {professor.niveauxScolaires.length > 0 && (
                                    <div className="flex items-start gap-2 text-gray-600">
                                        <GraduationCap size={14} className="mt-0.5 text-gray-400 flex-shrink-0" />
                                        <div className="flex flex-wrap gap-1">
                                            {professor.niveauxScolaires.map(niveau => (
                                                <span
                                                    key={niveau}
                                                    className="px-1.5 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-100"
                                                >
                                                    {NIVEAUX_SCOLAIRE.find(n => n.key === niveau)?.nameKey || niveau}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {professor.subjects.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {professor.subjects.map(subject => (
                                            <span
                                                key={subject}
                                                className="px-2 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100"
                                            >
                                                {subject}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <div className="flex items-center gap-2 pt-2">
                                    {professor.socialMedia?.linkedin && (
                                        <a href={professor.socialMedia.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-600">
                                            <Linkedin size={18} />
                                        </a>
                                    )}
                                    {professor.socialMedia?.twitter && (
                                        <a href={professor.socialMedia.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-sky-500">
                                            <Twitter size={18} />
                                        </a>
                                    )}
                                    {professor.socialMedia?.facebook && (
                                        <a href={professor.socialMedia.facebook} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-indigo-700">
                                            <Facebook size={18} />
                                        </a>
                                    )}
                                    {professor.socialMedia?.whatsapp && (
                                        <a href={professor.socialMedia.whatsapp} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-500">
                                            <MessageSquare size={18} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50/50 px-4 py-3 border-t border-gray-100 flex justify-end gap-2">
                            <button
                                onClick={() => handleOpenModal(professor)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Modifier"
                            >
                                <Edit size={18} />
                            </button>
                            <button
                                onClick={() => openDeleteConfirmation(professor)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Supprimer"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredProfessors.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <GraduationCap size={64} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">Aucun professeur trouvé</h3>
                    <p className="text-gray-500 mt-1">Ajoutez votre premier professeur pour commencer</p>
                </div>
            )}

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) handleCloseModal();
                    }}
                >
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                        <GraduationCap size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold">
                                            {editingProfessor ? 'Modifier le professeur' : 'Nouveau professeur'}
                                        </h2>
                                        <p className="text-blue-100 text-sm mt-0.5">
                                            {editingProfessor ? 'Mettez à jour les informations' : 'Ajoutez un nouveau membre de l\'équipe'}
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

                        {/* Form */}
                        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto">
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    {/* Left Column - Photo & Basic Info */}
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2 text-center">Photo</label>
                                            <div className="flex flex-col items-center gap-4">
                                                <label htmlFor="picture-upload" className="cursor-pointer group">
                                                    <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 relative hover:border-blue-600 transition-all">
                                                        {imagePreview ? (
                                                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <Upload size={32} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                                                        )}
                                                    </div>
                                                </label>
                                                <input
                                                    id="picture-upload"
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleImageChange}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Nom Complet *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name || ''}
                                                onChange={handleFormChange}
                                                required
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone || ''}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">CIN</label>
                                            <input
                                                type="text"
                                                name="cin"
                                                value={formData.cin || ''}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>

                                    {/* Right Columns - Detailed Info */}
                                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Date de Naissance</label>
                                            <input
                                                type="date"
                                                name="dob"
                                                value={formData.dob || ''}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Genre</label>
                                            <select
                                                name="gender"
                                                value={formData.gender || ''}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            >
                                                <option value="Male">Homme</option>
                                                <option value="Female">Femme</option>
                                                <option value="Other">Autre</option>
                                            </select>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Niveaux Scolaires</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {NIVEAUX_SCOLAIRE.map(niveau => (
                                                    <label
                                                        key={niveau.key}
                                                        className="flex items-center gap-2 p-2 rounded-lg border cursor-pointer hover:bg-blue-50 has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            value={niveau.key}
                                                            checked={formData.niveauxScolaires?.includes(niveau.key)}
                                                            onChange={handleNiveauChange}
                                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                        />
                                                        <span className="text-sm font-medium text-gray-700">{niveau.nameKey}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Matières Enseignées</label>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                                {SUBJECTS.map(subject => (
                                                    <label
                                                        key={subject}
                                                        className="flex items-center gap-2 p-2 rounded-lg border cursor-pointer hover:bg-emerald-50 has-[:checked]:bg-emerald-50 has-[:checked]:border-emerald-500"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            value={subject}
                                                            checked={formData.subjects?.includes(subject)}
                                                            onChange={handleSubjectChange}
                                                            className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                                        />
                                                        <span className="text-sm font-medium text-gray-700">{subject}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={derivedEmail}
                                                onChange={handleFormChange}
                                                required
                                                readOnly={!editingProfessor}
                                                className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none ${!editingProfessor ? 'bg-gray-100' : ''}`}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Mot de passe {editingProfessor && '(laisser vide pour ne pas changer)'}</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    name="password"
                                                    defaultValue={derivedPassword}
                                                    readOnly={!editingProfessor}
                                                    className={`w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none ${!editingProfessor ? 'bg-gray-100' : ''}`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                                                >
                                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2 pt-4 border-t">
                                            <h4 className="font-semibold text-gray-700 mb-4">Réseaux Sociaux</h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
                                                    <input
                                                        type="url"
                                                        name="linkedin"
                                                        value={formData.socialMedia?.linkedin || ''}
                                                        onChange={handleSocialMediaChange}
                                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">Twitter</label>
                                                    <input
                                                        type="url"
                                                        name="twitter"
                                                        value={formData.socialMedia?.twitter || ''}
                                                        onChange={handleSocialMediaChange}
                                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">Facebook</label>
                                                    <input
                                                        type="url"
                                                        name="facebook"
                                                        value={formData.socialMedia?.facebook || ''}
                                                        onChange={handleSocialMediaChange}
                                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp</label>
                                                    <input
                                                        type="url"
                                                        name="whatsapp"
                                                        value={formData.socialMedia?.whatsapp || ''}
                                                        onChange={handleSocialMediaChange}
                                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                                            <select
                                                name="status"
                                                value={formData.status || 'Active'}
                                                onChange={handleFormChange}
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                            >
                                                <option value="Active">Actif</option>
                                                <option value="Inactive">Inactif</option>
                                            </select>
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
                                    {editingProfessor ? 'Enregistrer' : 'Ajouter'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && professorToDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setIsDeleteModalOpen(false);
                    }}
                >
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        <div className="text-center">
                            <Trash2 size={48} className="mx-auto text-red-500 mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Supprimer le professeur</h3>
                            <p className="text-gray-500 mb-6">
                                Êtes-vous sûr de vouloir supprimer <strong>{professorToDelete.name}</strong>?
                            </p>
                            <div className="flex justify-center gap-3">
                                <Button
                                    onClick={() => setIsDeleteModalOpen(false)}
                                    className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </Button>
                                <Button
                                    onClick={confirmDelete}
                                    className="bg-red-600 text-white hover:bg-red-700"
                                >
                                    Supprimer
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
