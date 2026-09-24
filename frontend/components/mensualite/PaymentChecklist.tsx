'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { tuitionsService, TuitionRow } from '@/lib/services/tuitions';
import { formatMonth } from '@/lib/academicMonths';
import { useSchoolProfile } from '@/hooks/useSchoolProfile';
import { printSoutienReceipt, type SoutienReceiptData, type SoutienPrintFormat } from '@/lib/printSoutienReceipt';
import PrintFormatModal from '@/components/PrintFormatModal';

interface Props {
    studentId: string;
    studentName: string;
}

const cellKey = (subjectKey: string, month: string) => `${subjectKey}::${month}`;

export default function PaymentChecklist({ studentId, studentName }: Props) {
    const { profile } = useSchoolProfile();
    const [rows, setRows] = useState<TuitionRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [checked, setChecked] = useState<Set<string>>(new Set());
    const [manualKey, setManualKey] = useState('');
    const [manualAmount, setManualAmount] = useState('');
    const [method, setMethod] = useState('Cash');
    const [loadError, setLoadError] = useState('');
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [lastReceipt, setLastReceipt] = useState<SoutienReceiptData | null>(null);
    const [pendingPrint, setPendingPrint] = useState<SoutienReceiptData | null>(null);
    const loadRequestRef = useRef(0);

    // isRefresh=true is used after a successful save: it re-fetches the grid
    // to show up-to-date amounts/status without blanking out the whole
    // checklist (and the just-enabled Imprimer button) behind a "Chargement..."
    // screen, which made the print button look broken if clicked right after
    // saving.
    const loadGrid = (isRefresh = false) => {
        const requestId = ++loadRequestRef.current;
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        tuitionsService
            .getByStudent(studentId)
            .then((data) => {
                if (loadRequestRef.current !== requestId) return;
                setRows(data);
            })
            .catch((err) => {
                if (loadRequestRef.current !== requestId) return;
                setLoadError(err.response?.data?.message || 'Impossible de charger les paiements');
            })
            .finally(() => {
                if (loadRequestRef.current !== requestId) return;
                setLoading(false);
                setRefreshing(false);
            });
    };

    useEffect(() => {
        setRows([]);
        setChecked(new Set());
        setManualKey('');
        setManualAmount('');
        setFormError('');
        setLoadError('');
        setLastReceipt(null);
        loadGrid();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [studentId]);

    const unpaidRows = useMemo(() => rows.filter((r) => r.status !== 'PAID'), [rows]);
    const neverPaidAnything = rows.length > 0 && rows.every((r) => r.amountPaid === 0);

    const toggleChecked = (row: TuitionRow) => {
        const key = cellKey(row.subjectKey, row.month);
        setChecked((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const manualRow = useMemo(
        () => unpaidRows.find((r) => cellKey(r.subjectKey, r.month) === manualKey) || null,
        [unpaidRows, manualKey]
    );

    const handleSubmit = async () => {
        setFormError('');
        setLastReceipt(null);

        const items: { row: TuitionRow; newAmountPaid: number }[] = unpaidRows
            .filter((row) => checked.has(cellKey(row.subjectKey, row.month)))
            .map((row) => ({ row, newAmountPaid: row.amountDue }));

        if (manualRow && manualAmount) {
            const manualValue = Number(manualAmount);
            if (isNaN(manualValue) || manualValue <= manualRow.amountPaid) {
                setFormError('Le montant du paiement manuel doit être supérieur au montant déjà payé pour ce mois');
                return;
            }
            if (manualValue > manualRow.amountDue) {
                setFormError('Le montant du paiement manuel dépasse le montant dû pour ce mois');
                return;
            }
            // Avoid double-submitting the same subject/month if it's both checked and picked manually.
            if (!items.some((item) => cellKey(item.row.subjectKey, item.row.month) === manualKey)) {
                items.push({ row: manualRow, newAmountPaid: manualValue });
            }
        }

        if (items.length === 0) {
            setFormError('Cochez au moins un mois, ou remplissez le paiement manuel avec un montant valide');
            return;
        }

        setSubmitting(true);
        const receiptItems: { description: string; amount: number }[] = [];
        const succeededKeys = new Set<string>();
        let total = 0;
        let failure: { row: TuitionRow; message: string } | null = null;

        for (const { row, newAmountPaid } of items) {
            try {
                await tuitionsService.mark({
                    studentId: row.studentId,
                    subjectKey: row.subjectKey,
                    subjectLabel: row.subjectLabel,
                    groupId: row.groupId,
                    month: row.month,
                    amountPaid: newAmountPaid,
                    method,
                });
                const delta = newAmountPaid - row.amountPaid;
                receiptItems.push({ description: `${row.subjectLabel} - ${formatMonth(row.month)}`, amount: delta });
                total += delta;
                succeededKeys.add(cellKey(row.subjectKey, row.month));
            } catch (err: any) {
                failure = { row, message: err.response?.data?.message || "Échec de l'enregistrement" };
                break;
            }
        }

        // Un-check/clear only what actually succeeded, and refresh from the
        // server so amounts shown reflect reality even on a partial failure.
        setChecked((prev) => {
            const next = new Set(prev);
            succeededKeys.forEach((key) => next.delete(key));
            return next;
        });
        if (manualKey && succeededKeys.has(manualKey)) {
            setManualKey('');
            setManualAmount('');
        }
        if (succeededKeys.size > 0) loadGrid(true);

        if (failure) {
            const prefix = succeededKeys.size > 0
                ? `${succeededKeys.size} paiement(s) enregistré(s), puis erreur sur ${failure.row.subjectLabel} - ${formatMonth(failure.row.month)}: `
                : '';
            setFormError(`${prefix}${failure.message}`);
        }
        if (receiptItems.length > 0) {
            setLastReceipt({
                receiptNumber: `MENS ${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                date: new Date().toISOString(),
                issuedTo: studentName,
                paymentMethod: method,
                items: receiptItems,
                totalAmount: total,
            });
        }
        setSubmitting(false);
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

    if (loading) return <p className="text-gray-500 text-sm py-4">Chargement...</p>;

    if (loadError) return <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{loadError}</div>;

    if (rows.length === 0) {
        return <p className="text-gray-500 text-center py-8 text-sm">Cet élève n'a aucune matière enregistrée</p>;
    }

    return (
        <div className="space-y-4">
            <PrintFormatModal open={!!pendingPrint} onClose={() => setPendingPrint(null)} onPick={confirmPrint} />

            {neverPaidAnything && (
                <div className="bg-orange-50 border border-orange-200 text-orange-800 p-3 rounded-lg text-sm">
                    ⚠ Cet élève n'a encore payé aucun mois. Cochez les mois à régler ci-dessous, ou utilisez le paiement manuel pour un montant partiel.
                </div>
            )}

            <div className="rounded-lg border border-gray-200 bg-white">
                <div className="px-4 py-2 bg-gray-100 font-semibold text-sm border-b border-gray-200">
                    Mois impayés — {studentName}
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

            {unpaidRows.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
                    <p className="text-sm font-semibold text-gray-700">Paiement manuel (montant personnalisé, ex: partiel)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                            value={manualKey}
                            onChange={(e) => setManualKey(e.target.value)}
                            className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm"
                        >
                            <option value="">Mois à payer...</option>
                            {unpaidRows.map((row) => (
                                <option key={cellKey(row.subjectKey, row.month)} value={cellKey(row.subjectKey, row.month)}>
                                    {row.subjectLabel} — {formatMonth(row.month)} (reste {row.amountDue - row.amountPaid} DH)
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            value={manualAmount}
                            onChange={(e) => setManualAmount(e.target.value)}
                            placeholder="Montant total payé (DH)"
                            disabled={!manualKey}
                            className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm disabled:bg-gray-50"
                        />
                    </div>
                </div>
            )}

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
                    title={lastReceipt ? undefined : 'Enregistrez un paiement pour activer l\'impression du reçu'}
                    className="px-4 py-2 border-2 border-gray-200 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Imprimer
                </button>
                {refreshing && <span className="text-xs text-gray-400">Mise à jour...</span>}
            </div>

            {formError && <p className="text-red-600 text-sm">{formError}</p>}
        </div>
    );
}
