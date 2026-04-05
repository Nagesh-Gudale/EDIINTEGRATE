import { useState, useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { PremiumCard } from "@/components/PremiumCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FileText, Loader2 } from "lucide-react";
import { fetchReconciliation } from "@/lib/api";

const Reconciliation835_837 = () => {
    const [data, setData] = useState<any[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // Attempt to parse out fileid, or gracefully degrade
    const fileId = sessionStorage.getItem("fileId") || "demo-file-id";
    const fileName = sessionStorage.getItem("fileName") || "835_837_Reconciliation.edi";

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const result = await fetchReconciliation(fileId);
                setData(result);
            } catch (err) {
                setData([]);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [fileId]);

    return (
        <SidebarProvider>
            <div className="flex h-screen w-full bg-background font-sans selection:bg-primary/30 text-foreground overflow-hidden">
                <AppSidebar />
                <div className="flex-1 flex flex-col h-full bg-card border-r border-border relative z-10 min-w-0">
                    <header className="h-14 mt-1 flex shrink-0 items-center justify-between border-b border-border px-6 bg-card">
                        <div className="flex items-center gap-3">
                            <SidebarTrigger className="text-muted-foreground hover:text-white" />
                            <div className="flex items-center gap-2 font-heading font-bold text-lg tracking-tight truncate">
                                <FileText className="w-5 h-5 text-primary shrink-0" />
                                <h2 className="text-xl font-medium tracking-tight">835 vs 837 Reconciliation</h2>
                            </div>
                            <div className="h-4 w-px bg-white/10 mx-2 shrink-0" />
                            <span className="text-sm font-medium text-muted-foreground truncate">{fileName}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <ThemeToggle />
                        </div>
                    </header>

                    <main className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-6 flex flex-col w-full h-full">
                        <PremiumCard className="flex flex-col p-6 min-h-[500px]">
                            <h3 className="text-xs font-bold text-muted-foreground mb-4 tracking-widest uppercase flex items-center justify-between shrink-0">
                                Claims vs Payments
                            </h3>
                            
                            <div className="flex-1 overflow-auto rounded-lg border border-border/10 bg-secondary/10 relative">
                                {isLoading ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
                                        <span className="text-muted-foreground text-sm font-medium">Loading reconciliation data...</span>
                                    </div>
                                ) : (!data || data.length === 0) ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <p className="text-muted-foreground text-sm font-medium">No reconciliation data available</p>
                                    </div>
                                ) : (
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-muted-foreground uppercase bg-secondary/50 border-b border-border/20 sticky top-0">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">Claim ID</th>
                                                <th className="px-6 py-3 font-semibold">Billed Amount (837)</th>
                                                <th className="px-6 py-3 font-semibold">Paid Amount (835)</th>
                                                <th className="px-6 py-3 font-semibold">Difference</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border/10">
                                            {data.map((row, idx) => {
                                                const billed = Number(row.billedAmount) || 0;
                                                const paid = Number(row.paidAmount) || 0;
                                                const diff = billed - paid;
                                                const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
                                                
                                                return (
                                                    <tr key={idx} className="hover:bg-primary/5 transition-colors group animate-in fade-in duration-300">
                                                        <td className="px-6 py-4 font-mono text-[13px] text-slate-300">{row.claimId || "Unknown"}</td>
                                                        <td className="px-6 py-4 text-slate-300">{formatCurrency(billed)}</td>
                                                        <td className="px-6 py-4 text-slate-300">{formatCurrency(paid)}</td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-2 py-1 rounded text-[13px] font-semibold font-mono ${
                                                                diff === 0 ? 'text-green-500' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                                                            }`}>
                                                                {diff === 0 ? 'MATCH' : formatCurrency(diff)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </PremiumCard>
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
};

export default Reconciliation835_837;
