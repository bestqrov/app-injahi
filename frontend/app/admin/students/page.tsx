'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Search, Users } from 'lucide-react';
import { getStudents, createStudent, updateStudent, deleteStudent } from '@/lib/services/students';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Table } from '@/components/ui/Table';
import { DatePicker } from '@/components/ui/DatePicker';
import { useDebounce } from '@/hooks/useDebounce';
import type { Student, StudentFormData, Group } from '@/types';
import { formatDate } from '@/lib/utils';

export default function StudentsPage() {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const [selectedStudentForGroup, setSelectedStudentForGroup] = useState<Student | null>(null);
    const [availableGroups, setAvailableGroups] = useState<Group[]>([]);
    const [selectedGroupId, setSelectedGroupId] = useState('');
    const [formData, setFormData] = useState<StudentFormData>({
        name: '',
        surname: '',
        phone: '',
        cin: '',
        address: '',
        birthDate: '',
    });

    const debouncedSearch = useDebounce(searchQuery, 300);

    useEffect(() => {
        loadStudents();
        const storedGroups = localStorage.getItem('groups');
        if (storedGroups) {
            setAvailableGroups(JSON.parse(storedGroups));
        }
    }, []);

    const loadStudents = async () => {
        try {
            setLoading(true);
            const data = await getStudents();
            setStudents(data);
        } catch (error) {
            console.error('Failed to load students:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        try {
            await createStudent(formData);
            await loadStudents();
            handleCloseModal();
        } catch (error) {
            console.error('Failed to save student:', error);
        }
    };



    const handleDelete = async (student: Student) => {
        if (confirm(`Delete student ${student.name} ${student.surname}?`)) {
            try {
                await deleteStudent(student.id);
                await loadStudents();
            } catch (error) {
                console.error('Failed to delete student:', error);
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({
            name: '',
            surname: '',
            phone: '',
            cin: '',
            address: '',
            birthDate: '',
        });
    };

    const filteredStudents = students.filter((student) =>
        `${student.name} ${student.surname}`.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    const columns = [
        { key: 'name', label: 'Name', render: (s: Student) => `${s.name} ${s.surname}` },
        { key: 'phone', label: 'Phone' },
        { key: 'cin', label: 'CIN' },
        { key: 'birthDate', label: 'Birth Date', render: (s: Student) => s.birthDate ? formatDate(s.birthDate) : '-' },
    ];

    const handleOpenGroupModal = (student: Student) => {
        setSelectedStudentForGroup(student);
        setSelectedGroupId('');
        setIsGroupModalOpen(true);
    };

    const handleAssignGroup = () => {
        if (!selectedStudentForGroup || !selectedGroupId) return;

        const updatedGroups = availableGroups.map(group => {
            if (group.id === selectedGroupId) {
                if (!group.studentIds.includes(selectedStudentForGroup.id)) {
                    return { ...group, studentIds: [...group.studentIds, selectedStudentForGroup.id] };
                }
            }
            return group;
        });

        setAvailableGroups(updatedGroups);
        localStorage.setItem('groups', JSON.stringify(updatedGroups));
        setIsGroupModalOpen(false);
        alert(`Student added to group successfully!`);
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Students</h1>
                    <p className="text-gray-600 mt-1">Manage student records</p>
                </div>
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        type="text"
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="bg-white rounded-lg shadow p-8 text-center">
                    Loading students...
                </div>
            ) : filteredStudents.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                    No students found
                </div>
            ) : (
                <div className="space-y-8">
                    {Object.entries(
                        filteredStudents.reduce((acc, student) => {
                            const level = student.schoolLevel || 'Non classé';
                            if (!acc[level]) acc[level] = [];
                            acc[level].push(student);
                            return acc;
                        }, {} as Record<string, Student[]>)
                    )
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([level, levelStudents]) => (
                            <div key={level}>
                                <h2 className="text-xl font-bold mb-4 px-4 border-l-4 border-blue-500 text-gray-800">
                                    {level} ({levelStudents.length})
                                </h2>
                                <div className="bg-white rounded-lg shadow">
                                    <Table
                                        data={levelStudents}
                                        columns={columns}
                                        onDelete={handleDelete}
                                        loading={false}
                                        emptyMessage="No students in this level"
                                        extraActions={[
                                            {
                                                icon: <Users className="h-4 w-4" />,
                                                label: 'Assign to Group',
                                                onClick: handleOpenGroupModal,
                                                title: 'Assign to Group'
                                            }
                                        ]}
                                    />
                                </div>
                            </div>
                        ))}
                </div>
            )}

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title="Add Student"
                footer={
                    <>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit}>
                            Create
                        </Button>
                    </>
                }
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="First Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <Input
                            label="Last Name"
                            value={formData.surname}
                            onChange={(e) => setFormData({ ...formData, surname: e.target.value })}
                            required
                        />
                    </div>
                    <Input
                        label="Phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                    <Input
                        label="CIN"
                        value={formData.cin}
                        onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                    />
                    <Input
                        label="Address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                    <DatePicker
                        label="Birth Date"
                        value={formData.birthDate}
                        onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    />
                </form>
            </Modal>

            {/* Group Assignment Modal */}
            <Modal
                isOpen={isGroupModalOpen}
                onClose={() => setIsGroupModalOpen(false)}
                title="Assign Student to Group"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsGroupModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleAssignGroup} disabled={!selectedGroupId}>
                            Assign
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Select a group for <strong>{selectedStudentForGroup?.name} {selectedStudentForGroup?.surname}</strong>
                    </p>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Select Group</label>
                        <select
                            value={selectedGroupId}
                            onChange={(e) => setSelectedGroupId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">-- Select a group --</option>
                            {availableGroups.map(group => (
                                <option key={group.id} value={group.id}>
                                    {group.name} ({group.subject} - {group.niveau})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
