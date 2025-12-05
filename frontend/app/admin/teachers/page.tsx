'use client';

import { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, Eye, EyeOff, Users } from 'lucide-react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import axios from 'axios';

interface Teacher {
    id: string;
    name: string;
    email: string;
    phone?: string;
    subjects: string[];
    groups?: any[];
    createdAt: string;
}

export default function TeachersManagementPage() {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        subjects: [] as string[],
    });

    const availableSubjects = [
        'Mathématiques',
        'Physique',
        'Chimie',
        'SVT',
        'Français',
        'Anglais',
        'Allemand',
        'Espagnol',
        'Arabe',
        'Histoire-Géographie',
        'Philosophie',
        'Informatique',
    ];

    useEffect(() => {
        fetchTeachers();
    }, []);

    const fetchTeachers = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/teachers', {
                headers: { Authorization: `Bearer ${token}` },
            });
            setTeachers(response.data.data || []);
        } catch (error) {
            console.error('Error fetching teachers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('token');

            if (editingTeacher) {
                // Update teacher
                await axios.put(
                    `http://localhost:5000/teachers/${editingTeacher.id}`,
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } else {
                // Create new teacher
                await axios.post(
                    'http://localhost:5000/teachers',
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            }

            fetchTeachers();
            resetForm();
        } catch (error: any) {
            console.error('Error saving teacher:', error);
            alert(error.response?.data?.error || 'Erreur lors de la sauvegarde');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cet enseignant ?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/teachers/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchTeachers();
        } catch (error) {
            console.error('Error deleting teacher:', error);
            alert('Erreur lors de la suppression');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            email: '',
            password: '',
            phone: '',
            subjects: [],
        });
        setEditingTeacher(null);
        setShowForm(false);
        setShowPassword(false);
    };

    const toggleSubject = (subject: string) => {
        setFormData(prev => ({
            ...prev,
            subjects: prev.subjects.includes(subject)
                ? prev.subjects.filter(s => s !== subject)
                : [...prev.subjects, subject],
        }));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Gestion des Enseignants</h1>
                    <p className="text-gray-600 mt-1">Créer et gérer les comptes enseignants</p>
                </div>
                <Button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white"
                >
                    <PlusCircle size={20} />
                    Nouvel Enseignant
                </Button>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                            <h2 className="text-2xl font-bold">
                                {editingTeacher ? 'Modifier l\'Enseignant' : 'Nouvel Enseignant'}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Basic Info */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg text-gray-800">Informations de Base</h3>

                                <Input
                                    label="Nom Complet *"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="Ex: Ahmed Alami"
                                />

                                <Input
                                    label="Email *"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    placeholder="ahmed.alami@arwaeduc.edu"
                                />

                                <div className="relative">
                                    <Input
                                        label="Mot de passe *"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required={!editingTeacher}
                                        placeholder="Minimum 6 caractères"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>

                                <Input
                                    label="Téléphone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+212 6 12 34 56 78"
                                />
                            </div>

                            {/* Subjects */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-lg text-gray-800">Matières Enseignées</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {availableSubjects.map((subject) => (
                                        <label
                                            key={subject}
                                            className={`flex items-center gap-2 p-3 border-2 rounded-lg cursor-pointer transition-all ${formData.subjects.includes(subject)
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-gray-200 hover:border-blue-300'
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.subjects.includes(subject)}
                                                onChange={() => toggleSubject(subject)}
                                                className="w-4 h-4 text-blue-600"
                                            />
                                            <span className="text-sm font-medium">{subject}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-4 border-t">
                                <Button
                                    type="submit"
                                    className="flex-1 bg-blue-600 text-white"
                                >
                                    {editingTeacher ? 'Mettre à jour' : 'Créer l\'Enseignant'}
                                </Button>
                                <Button
                                    type="button"
                                    onClick={resetForm}
                                    className="flex-1 bg-gray-200"
                                >
                                    Annuler
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Teachers List */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                            <tr>
                                <th className="px-6 py-4 text-left font-semibold">Nom</th>
                                <th className="px-6 py-4 text-left font-semibold">Email</th>
                                <th className="px-6 py-4 text-left font-semibold">Téléphone</th>
                                <th className="px-6 py-4 text-left font-semibold">Matières</th>
                                <th className="px-6 py-4 text-left font-semibold">Groupes</th>
                                <th className="px-6 py-4 text-center font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {teachers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        <Users size={48} className="mx-auto mb-4 text-gray-300" />
                                        <p className="text-lg font-medium">Aucun enseignant</p>
                                        <p className="text-sm mt-1">Cliquez sur "Nouvel Enseignant" pour commencer</p>
                                    </td>
                                </tr>
                            ) : (
                                teachers.map((teacher) => (
                                    <tr key={teacher.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{teacher.name}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-600">{teacher.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-600">{teacher.phone || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {teacher.subjects.slice(0, 2).map((subject, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                                                    >
                                                        {subject}
                                                    </span>
                                                ))}
                                                {teacher.subjects.length > 2 && (
                                                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                                        +{teacher.subjects.length - 2}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-600">{teacher.groups?.length || 0}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleDelete(teacher.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
                <div className="flex items-start">
                    <svg className="w-6 h-6 text-blue-500 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                        <h3 className="font-semibold text-blue-800">Comment ça marche ?</h3>
                        <ul className="text-blue-700 text-sm mt-2 space-y-1">
                            <li>• Créez un enseignant avec son email et mot de passe</li>
                            <li>• L'enseignant pourra se connecter avec ces identifiants</li>
                            <li>• Assignez des matières à chaque enseignant</li>
                            <li>• Les enseignants verront leurs groupes et étudiants dans leur tableau de bord</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
