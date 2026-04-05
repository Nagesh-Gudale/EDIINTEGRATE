import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FileText, GitCompare, LayoutDashboard, Database, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiffLineProps {
  content: string;
  count: number;
  status?: "added" | "removed" | "modified" | "none";
}

const DiffLine = ({ content, count, status = "none" }: DiffLineProps) => {
  const bgClass = {
    added: "bg-green-500/10 dark:bg-green-500/10 text-green-700 dark:text-green-400 border-l-2 border-green-500/50",
    removed: "bg-red-500/10 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-l-2 border-red-500/50",
    modified: "bg-yellow-500/10 dark:bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-l-2 border-yellow-500/50",
    none: "text-muted-foreground/80"
  }[status];

  return (
    <div className={cn("flex group font-mono text-[13px] leading-6", bgClass)}>
      <span className="w-12 shrink-0 text-right pr-4 text-muted-foreground/30 select-none border-r border-border/10 mr-4">
        {count}
      </span>
      <span className="flex-1 whitespace-pre px-2">{content}</span>
    </div>
  );
};

const ORIGINAL_DATA: DiffLineProps[] = [
  { content: "ISA*00*          *00*          *ZZ*RECEIVERID     *ZZ*SENDERID       *230401*1200*^*00501*000000001*0*T*:~", count: 1, status: "none" },
  { content: "GS*HC*RECEIVERID*SENDERID*20230401*1200*1*X*005010X222~", count: 2, status: "none" },
  { content: "ST*837*0001*005010X222~", count: 3, status: "none" },
  { content: "BGN*00*123*20230401*1200****4~", count: 4, status: "none" },
  { content: "NM1*85*2*HOSPITAL NAME*****XX*1234567890~", count: 5, status: "removed" }, // Line removed in revised
  { content: "PER*IC*EDI DEPT*TE*8005551212~", count: 6, status: "none" },
  { content: "NM1*87*2*FACILITY NAME*****XX*9876543210~", count: 7, status: "modified" },
  { content: "SBR*P*18*POLICY123******HM~", count: 8, status: "none" },
  { content: "NM1*IL*1*DOE*JOHN****MI*123456789A~", count: 9, status: "none" },
  { content: "DMG*D8*19700101*M~", count: 10, status: "none" },
  { content: "NM1*PR*2*PAYER NAME*****PI*PAYERID~", count: 11, status: "none" },
  { content: "CLM*A123BC*150.00***11:B:1*Y*A*Y*Y~", count: 12, status: "none" },
  { content: "HI*BK:84703~", count: 13, status: "none" },
  { content: "SE*13*0001~", count: 14, status: "none" },
  { content: "GE*1*1~", count: 15, status: "none" },
  { content: "IEA*1*000000001~", count: 16, status: "none" },
];

const REVISED_DATA: DiffLineProps[] = [
  { content: "ISA*00*          *00*          *ZZ*RECEIVERID     *ZZ*SENDERID       *230401*1200*^*00501*000000001*0*T*:~", count: 1, status: "none" },
  { content: "GS*HC*RECEIVERID*SENDERID*20230401*1200*1*X*005010X222~", count: 2, status: "none" },
  { content: "ST*837*0001*005010X222~", count: 3, status: "none" },
  { content: "BGN*00*123*20230401*1200****4~", count: 4, status: "none" },
  { content: "", count: 5, status: "none" }, // Spacer for removed line
  { content: "PER*IC*EDI DEPT*TE*8005551212~", count: 6, status: "none" },
  { content: "NM1*87*2*NEW FACILITY*****XX*9876543210~", count: 7, status: "modified" },
  { content: "SBR*P*18*POLICY123******HM~", count: 8, status: "none" },
  { content: "NM1*IL*1*DOE*JOHN****MI*123456789A~", count: 9, status: "none" },
  { content: "DMG*D8*19700101*M~", count: 10, status: "none" },
  { content: "NM1*QC*1*DOE*JANE****MI*123456789B~", count: 11, status: "added" }, // Added line
  { content: "NM1*PR*2*PAYER NAME*****PI*PAYERID~", count: 12, status: "none" },
  { content: "CLM*A123BC*150.00***11:B:1*Y*A*Y*Y~", count: 13, status: "none" },
  { content: "HI*BK:84703~", count: 14, status: "none" },
  { content: "SE*13*0001~", count: 15, status: "none" },
  { content: "GE*1*1~", count: 16, status: "none" },
  { content: "IEA*1*000000001~", count: 17, status: "none" },
];

const Compare = () => {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background font-sans selection:bg-primary/30 text-foreground overflow-hidden">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col h-full bg-card relative z-10 min-w-0">
          <header className="h-14 mt-1 flex shrink-0 items-center justify-between border-b border-border px-6 bg-card">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-white" />
              <div className="flex items-center gap-2 font-heading font-bold text-lg tracking-tight truncate">
                 <GitCompare className="w-5 h-5 text-primary shrink-0" />
                 EDI Compare
              </div>
              <div className="h-4 w-px bg-white/10 mx-2 shrink-0" />
              <span className="text-sm font-medium text-muted-foreground truncate uppercase tracking-widest text-[11px]">Side-by-Side Review</span>
            </div>
            <div className="flex items-center gap-4 shrink-0">
               <div className="flex items-center gap-3 px-3 py-1 bg-secondary/50 rounded-full border border-border/50">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Added</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Removed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Modified</span>
                  </div>
               </div>
               <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 p-6 overflow-hidden flex flex-col gap-4">
            <div className="flex items-center justify-between mb-2">
                <div className="flex flex-col">
                    <h2 className="text-xl font-medium tracking-tight">EDI Comparison Engine</h2>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                        <Info className="w-3 h-3" />
                        Previewing structural changes between transaction versions.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button className="text-[10px] font-bold uppercase tracking-widest px-4 py-2 bg-[#7c5cff] text-white rounded-md transition-all active:scale-95 shadow-lg shadow-[#7c5cff]/20">
                        Download Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6 flex-1 min-h-0">
              {/* Original Panel */}
              <div className="flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="px-4 py-2 bg-secondary/30 border-b border-border flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Original File</span>
                  <Database className="w-3 h-3 text-muted-foreground opacity-50" />
                </div>
                <div className="flex-1 overflow-auto custom-scrollbar p-0 bg-slate-50/50 dark:bg-[#050508]">
                  <div className="py-4">
                    {ORIGINAL_DATA.map((line, i) => (
                      <DiffLine key={i} {...line} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Revised Panel */}
              <div className="flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="px-4 py-2 bg-secondary/30 border-b border-border flex items-center justify-between">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Revised File</span>
                  <Database className="w-3 h-3 text-primary" />
                </div>
                <div className="flex-1 overflow-auto custom-scrollbar p-0 bg-slate-50/50 dark:bg-[#050508]">
                  <div className="py-4">
                    {REVISED_DATA.map((line, i) => (
                      <DiffLine key={i} {...line} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Compare;
