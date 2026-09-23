'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { getStudents } from '@/lib/services/students';
import { tuitionsService, TuitionRow } from '@/lib/services/tuitions';
import { formatMonth } from '@/lib/academicMonths';
import { useSchoolProfile } from '@/hooks/useSchoolProfile';
import { printSoutienReceipt, type SoutienReceiptData, type SoutienPrintFormat } from '@/lib/printSoutienReceipt';
import PrintFormatModal from '@/components/PrintFormatModal';

interface StudentOption {
    id: string;
    name: string;
    surname: string;
}

const cellKey = (subjectKey: string, month: string) => `${subjectKey}::${month}`;

export default function StudentTuitionTab() {
    const { profile } = useSchoolProfile();
    const [allStudents, setAllStudents] = useState<StudentOption[]>([]);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<StudentOption | null>(null);
    const [rows, setRows] = useState<TuitionRow[]>([]);
    const [checked, setChecked] = useState<Set<string>>(new Set());
    const [manualSubjectKey, setManualSubjectKey] = useState('');
    const [manualMonth, setManualMonth] = useState('');
    const [manualAmount, setManualAmount] = useState('');
    const [method, setMethod] = useState('Cash');
    const [searchError, setSearchError] = useState('');
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [lastReceipt, setLastReceipt] = useState<SoutienReceiptData | null>(null);
    const [pendingPrint, setPendingPrint] = useState<SoutienReceiptData | null>(null);
    const loadRequestRef = useRef(0);

    useEffect(() => {
        getStudents().then(setAllStudents).catch(() => setSearchError('Impossible de charger les élèves'));
    }, []);

    const matches = useMemo(() => {
        if (!query.trim()) return [];
        const q = query.toLowerCase();
        return allStudents
            .filter((s) => s.name.toLowerCase().startsWith(q) || s.surname.toLowerCase().startsWith(q))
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
        setChecked(new Set());
        setManualSubjectKey('');
        setManualMonth('');
        setManualAmount('');
        setLastReceipt(null);
        loadGrid(student.id);
    };

    const unpaidRows = useMemo(() => rows.filter((r) => r.status !== 'PAID'), [rows]);
    const subjectKeys = useMemo(() => Array.from(new Set(rows.map((r) => r.subjectKey))), [rows]);
    const months = useMemo(() => Array.from(new Set(rows.map((r) => r.month))), [rows]);
    const subjectLabelFor = (key: string) => rows.find((r) => r.subjectKey === key)?.subjectLabel || key;

    const toggleChecked = (row: TuitionRow) => {
        const key = cellKey(row.subjectKey, row.month);
        setChecked((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const handleSubmit = async () => {
        if (!selected) return;
        setFormError('');

        const items: { row: TuitionRow; newAmountPaid: number }[] = unpaidRows
            .filter((row) => checked.has(cellKey(row.subjectKey, row.month)))
            .map((row) => ({ row, newAmountPaid: row.amountDue }));

        if (manualSubjectKey && manualMonth && manualAmount) {
            const manualRow = rows.find((r) => r.subjectKey === manualSubjectKey && r.month === manualMonth);
            const manualValue = Number(manualAmount);
            if (manualRow && !isNaN(manualValue) && manualValue > manualRow.amountPaid) {
                items.push({ row: manualRow, newAmountPaid: manualValue });
            }
        }

        if (items.length === 0) {
            setFormError('Cochez au moins un mois, ou remplissez le paiement manuel avec un montant valide');
            return;
        }

        setSubmitting(true);
        try {
            const receiptItems: { description: string; amount: number }[] = [];
            let total = 0;
            for (const { row, newAmountPaid } of items) {
                await tuitionsService.mark({
                    studentId: row.studentId,
                    subjectKey: row.subjectKey,
                    subjectLabel: row.subjectLabel,
                    month: row.month,
                    amountPaid: newAmountPaid,
                    method,
                });
                const delta = newAmountPaid - row.amountPaid;
                receiptItems.push({ description: `${row.subjectLabel} - ${formatMonth(row.month)}`, amount: delta });
                total += delta;
            }

            const receipt: SoutienReceiptData = {
                receiptNumber: `MENS ${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                date: new Date().toISOString(),
                issuedTo: `${selected.name} ${selected.surname}`,
                paymentMethod: method,
                items: receiptItems,
                totalAmount: total,
            };
            setLastReceipt(receipt);
            setChecked(new Set());
            setManualSubjectKey('');
            setManualMonth('');
            setManualAmount('');
            loadGrid(selected.id);
        } catch (err: any) {
            setFormError(err.response?.data?.message || "Échec de l'enregistrement");
        } finally {
            setSubmitting(false);
        }
    };

    const handlePrint = () => {
        if (!lastReceipt) return;
        setPendingPrint(lastReceipt);
    };

    const confirmPrint = (format: SoutienPrintFormat) => {
        if (pendingPrint) {
            printSoutienReceipt(pendingPrint, { schoolName: profile.schoolName, address: profile.address, phone: profile.phone, logo: profile.logo }, format);
        }
        setPendingPrint(null);
    };

    return (
        <div className="space-y-4">
            <PrintFormatModal open={!!pendingPrint} onClose={() => setPendingPrint(null)} onPick={confirmPrint} />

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
                    placeholder="Rechercher un élève (tapez la 1ère lettre du nom ou prénom)..."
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

            {selected && rows.length > 0 && (
                <div className="space-y-4">
                    <div className="rounded-lg border border-gray-200 bg-white">
                        <div className="px-4 py-2 bg-gray-100 font-semibold text-sm border-b border-gray-200">
                            Mois impayés — {selected.name} {selected.surname}
                        </div>
                        {unpaidRows.length === 0 ? (
                            <p className="text-gray-500 text-center py-6 text-sm">Tous les mois sont payés</p>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {unpaidRows.map((row) => {
                                    const key = cellKey(row.subjectKey, row.month);
                                    const remaining = row.amountDue - row.amountPaid;
                                    return (
                                        <label key={key} className="flex items-center justify-between px-4 py-2 text-sm cursor-pointer hover:bg-gray-50">
                                            <span className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={checked.has(key)}
                                                    onChange={() => toggleChecked(row)}
                                                    className="w-4 h-4"
                                                />
                                                <span>{row.subjectLabel} — {formatMonth(row.month)}</span>
                                            </span>
                                            <span className="font-medium text-gray-700">{remaining} DH</span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
                        <p className="text-sm font-semibold text-gray-700">Paiement manuel (montant personnalisé)</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <select
                                value={manualSubjectKey}
                                onChange={(e) => setManualSubjectKey(e.target.value)}
                                className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm"
                            >
                                <option value="">Matière...</option>
                                {subjectKeys.map((key) => (
                                    <option key={key} value={key}>{subjectLabelFor(key)}</option>
                                ))}
                            </select>
                            <select
                                value={manualMonth}
                                onChange={(e) => setManualMonth(e.target.value)}
                                className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm"
                            >
                                <option value="">Mois...</option>
                                {months.map((m) => (
                                    <option key={m} value={m}>{formatMonth(m)}</option>
                                ))}
                            </select>
                            <input
                                type="number"
                                value={manualAmount}
                                onChange={(e) => setManualAmount(e.target.value)}
                                placeholder="Montant total (DH)"
                                className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <select
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                            className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm"
                        >
                            <option value="Cash">Espèces</option>
                            <option value="Virement">Virement</option>
                            <option value="Chèque">Chèque</option>
                        </select>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                        >
                            {submitting ? 'Enregistrement...' : 'Enregistrer'}
                        </button>
                        <button
                            onClick={handlePrint}
                            disabled={!lastReceipt}
                            className="px-4 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Imprimer
                        </button>
                    </div>

                    {formError && <p className="text-red-600 text-sm">{formError}</p>}
                </div>
            )}
        </div>
    );
}
