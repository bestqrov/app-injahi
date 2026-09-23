'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { getStudents } from '@/lib/services/students';
import { tuitionsService, TuitionRow } from '@/lib/services/tuitions';
import { formatMonth } from '@/lib/academicMonths';

interface StudentOption {
    id: string;
    name: string;
    surname: string;
}

const STATUS_STYLES: Record<TuitionRow['status'], { label: string; className: string }> = {
    PAID: { label: 'Payé', className: 'bg-green-100 text-green-700 border-green-300' },
    PARTIAL: { label: 'Partiel', className: 'bg-orange-100 text-orange-700 border-orange-300' },
    PENDING: { label: 'Impayé', className: 'bg-red-50 text-red-600 border-red-200' },
};

export default function StudentTuitionTab() {
    const [allStudents, setAllStudents] = useState<StudentOption[]>([]);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<StudentOption | null>(null);
    const [rows, setRows] = useState<TuitionRow[]>([]);
    const [editing, setEditing] = useState<TuitionRow | null>(null);
    const [amountInput, setAmountInput] = useState('');
    const [method, setMethod] = useState('Cash');
    const [searchError, setSearchError] = useState('');
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const loadRequestRef = useRef(0);

    useEffect(() => {
        getStudents().then(setAllStudents).catch(() => setSearchError('Impossible de charger les élèves'));
    }, []);

    const matches = useMemo(() => {
        if (!query.trim()) return [];
        const q = query.toLowerCase();
        return allStudents
            .filter((s) => `${s.name} ${s.surname}`.toLowerCase().includes(q))
            .slice(0, 8);
    }, [query, allStudents]);

    const loadGrid = (studentId: string) => {
        const requestId = ++loadRequestRef.current;
        tuitionsService
            .getByStudent(studentId)
            .then((data) => {
                if (loadRequestRef.current !== requestId) return;
                setRows(data);
            })
            .catch((err) => {
                if (loadRequestRef.current !== requestId) return;
                setSearchError(err.response?.data?.message || 'Impossible de charger les paiements');
            });
    };

    const handlePick = (student: StudentOption) => {
        setSelected(student);
        setQuery(`${student.name} ${student.surname}`);
        setSearchError('');
        loadGrid(student.id);
    };

    const subjectKeys = useMemo(() => Array.from(new Set(rows.map((r) => r.subjectKey))), [rows]);
    const months = useMemo(() => Array.from(new Set(rows.map((r) => r.month))), [rows]);

    const cellFor = (subjectKey: string, month: string) => rows.find((r) => r.subjectKey === subjectKey && r.month === month);

    const openEditor = (row: TuitionRow) => {
        setEditing(row);
        setAmountInput(String(row.amountPaid));
        setFormError('');
    };

    const handleSubmit = async () => {
        if (!editing) return;
        const value = Number(amountInput);
        if (isNaN(value) || value <= editing.amountPaid) {
            setFormError('Le montant doit être supérieur au montant déjà payé');
            return;
        }
        setSubmitting(true);
        try {
            await tuitionsService.mark({
                studentId: editing.studentId,
                subjectKey: editing.subjectKey,
                subjectLabel: editing.subjectLabel,
                month: editing.month,
                amountPaid: value,
                method,
            });
            setEditing(null);
            setFormError('');
            if (selected) loadGrid(selected.id);
        } catch (err: any) {
            setFormError(err.response?.data?.message || "Échec de l'enregistrement");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="relative max-w-md">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setSelected(null);
                        setRows([]);
                        setSearchError('');
                    }}
                    placeholder="Rechercher un élève par nom..."
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg"
                />
                {!selected && matches.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                        {matches.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => handlePick(s)}
                                className="w-full text-left px-4 py-2 hover:bg-gray-50"
                            >
                                {s.name} {s.surname}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {searchError && <div className="bg-red-50 text-red-600 p-3 rounded-lg">{searchError}</div>}

            {selected && rows.length === 0 && (
                <p className="text-gray-500 text-center py-8">Cet élève n'a aucune matière enregistrée</p>
            )}

            {rows.length > 0 && (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="border border-gray-200 p-2 text-left">Matière</th>
                                {months.map((m) => (
                                    <th key={m} className="border border-gray-200 p-2 text-center">
                                        {formatMonth(m)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {subjectKeys.map((key) => (
                                <tr key={key}>
                                    <td className="border border-gray-200 p-2 font-medium">
                                        {rows.find((r) => r.subjectKey === key)?.subjectLabel || key}
                                    </td>
                                    {months.map((m) => {
                                        const cell = cellFor(key, m);
                                        if (!cell) return <td key={m} className="border border-gray-200 p-2" />;
                                        return (
                                            <td key={m} className="border border-gray-200 p-1 text-center">
                                                <button
                                                    onClick={() => openEditor(cell)}
                                                    className={`w-full px-2 py-1 rounded border text-xs font-medium ${STATUS_STYLES[cell.status].className}`}
                                                >
                                                    {STATUS_STYLES[cell.status].label}
                                                    <div>{cell.amountPaid}/{cell.amountDue} DH</div>
                                                </button>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {editing && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 space-y-4">
                        <h3 className="font-bold text-lg">
                            {editing.subjectLabel} — {formatMonth(editing.month)}
                        </h3>
                        <p className="text-sm text-gray-500">
                            Déjà payé: {editing.amountPaid} DH / Dû: {editing.amountDue} DH
                        </p>
                        <div>
                            <label className="block text-sm font-medium mb-1">Nouveau montant payé (total)</label>
                            <input
                                type="number"
                                value={amountInput}
                                onChange={(e) => setAmountInput(e.target.value)}
                                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Méthode</label>
                            <select
                                value={method}
                                onChange={(e) => setMethod(e.target.value)}
                                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg"
                            >
                                <option value="Cash">Espèces</option>
                                <option value="Virement">Virement</option>
                                <option value="Chèque">Chèque</option>
                            </select>
                        </div>
                        {formError && <p className="text-red-600 text-sm">{formError}</p>}
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setEditing(null);
                                    setFormError('');
                                }}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
                            >
                                {submitting ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
