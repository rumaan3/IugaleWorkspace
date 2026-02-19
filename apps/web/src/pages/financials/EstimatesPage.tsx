import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { CreateEstimateSheet } from "./CreateEstimateSheet";
import { useNavigate } from "react-router-dom";
import { EstimateRecord, getEstimateRecords, getLatestVersion } from "@/lib/estimate-store";
import { formatCurrency, usePreferredCurrency } from "@/lib/currency";

export default function EstimatesPage() {
    const navigate = useNavigate();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [records, setRecords] = useState<EstimateRecord[]>([]);
    const { currency } = usePreferredCurrency();

    const refreshRecords = () => {
        setRecords(getEstimateRecords());
    };

    useEffect(() => {
        refreshRecords();
    }, []);

    const estimates = useMemo(() => {
        return records.map((record) => {
            const latest = getLatestVersion(record);
            return {
                id: record.id,
                estimateNumber: record.estimateNumber,
                client: record.clientName,
                latestVersion: latest.version,
                date: new Date(latest.updatedAt).toLocaleDateString(),
                amount: latest.amount,
                status: latest.status,
                versionsCount: record.versions.length,
            };
        });
    }, [records]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Estimates</h1>
                    <p className="text-muted-foreground">Create and manage professional quotations.</p>
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> New Estimate
                </Button>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Estimate #</TableHead>
                            <TableHead>Client</TableHead>
                            <TableHead>Latest Version</TableHead>
                            <TableHead>Last Updated</TableHead>
                            <TableHead>Versions</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {estimates.map((est) => (
                            <TableRow key={est.id} className="cursor-pointer" onClick={() => navigate(`/financials/estimates/${est.id}`)}>
                                <TableCell className="font-medium underline decoration-dotted underline-offset-4">{est.estimateNumber}</TableCell>
                                <TableCell>{est.client}</TableCell>
                                <TableCell>
                                    <Badge>v{est.latestVersion} (Latest)</Badge>
                                </TableCell>
                                <TableCell>{est.date}</TableCell>
                                <TableCell>{est.versionsCount}</TableCell>
                                <TableCell>{formatCurrency(est.amount, currency)}</TableCell>
                                <TableCell className="text-right">
                                    <Badge variant="outline">{est.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <CreateEstimateSheet
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onCreated={(estimateId) => {
                    refreshRecords();
                    navigate(`/financials/estimates/${estimateId}`);
                }}
            />
        </div>
    );
}
