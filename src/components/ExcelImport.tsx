import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Download, Upload, AlertCircle, CheckCircle2, FileSpreadsheet, Loader2, RefreshCw } from "lucide-react";
import { TeamMember, EffortLog } from "../types";

interface ExcelImportProps {
  existingTeam: TeamMember[];
  onBulkImport: (
    members: Array<{ name: string; role?: string }>,
    logs: Array<{
      memberName: string;
      date: string;
      ticketingHours: number;
      nonTicketingHours: number;
      notes?: string;
    }>
  ) => void;
}

interface ParsedSummary {
  newMembers: Array<{ name: string; role: string }>;
  existingMembersCount: number;
  totalLogsCount: number;
  logs: Array<{
    memberName: string;
    date: string;
    ticketingHours: number;
    nonTicketingHours: number;
    notes?: string;
  }>;
}

export default function ExcelImport({ existingTeam, onBulkImport }: ExcelImportProps) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<ParsedSummary | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Download Sample Template excel file
  const handleDownloadTemplate = () => {
    try {
      const sampleData = [
        {
          "Team Member": "Alice Carter",
          "Role": "Senior Engineer",
          "Date": "2026-06-22",
          "Ticketing Hours": 6.5,
          "Non-Ticketing Hours": 1.5,
          "Notes": "Worked on server setup & API performance issues"
        },
        {
          "Team Member": "Alice Carter",
          "Role": "Senior Engineer",
          "Date": "2026-06-23",
          "Ticketing Hours": 5.0,
          "Non-Ticketing Hours": 3.0,
          "Notes": "Sprint meeting & database query optimization"
        },
        {
          "Team Member": "Marcus Vance",
          "Role": "Support Specialist",
          "Date": "2026-06-22",
          "Ticketing Hours": 7.0,
          "Non-Ticketing Hours": 1.0,
          "Notes": "Handled client escalation queues and follow-ups"
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(sampleData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "ImportTemplate");

      // Polish layout - add nice column widths
      worksheet["!cols"] = [
        { wch: 18 }, // Team Member
        { wch: 18 }, // Role
        { wch: 12 }, // Date
        { wch: 16 }, // Ticketing Hours
        { wch: 20 }, // Non-Ticketing Hours
        { wch: 45 }  // Notes
      ];

      XLSX.writeFile(workbook, "utiltrack_bulk_import_template.xlsx");
    } catch (e) {
      setError("Failed to generate excel template.");
    }
  };

  // Helper to parse dates robustly
  const formatDateVal = (val: any): string => {
    if (!val) return "";
    
    if (val instanceof Date) {
      if (!isNaN(val.getTime())) {
        return val.toISOString().split("T")[0];
      }
    }

    const str = String(val).trim();
    if (!str) return "";

    // YYYY-MM-DD
    let match = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (match) {
      const y = match[1];
      const m = match[2].padStart(2, "0");
      const d = match[3].padStart(2, "0");
      return `${y}-${m}-${d}`;
    }

    // MM/DD/YYYY or M/D/YYYY
    match = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (match) {
      const m = match[1].padStart(2, "0");
      const d = match[2].padStart(2, "0");
      const y = match[3];
      return `${y}-${m}-${d}`;
    }

    // Attempt native JS date parsing
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split("T")[0];
    }

    return "";
  };

  // Main file processing logic
  const processFile = (file: File) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    setParsedData(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result;
        if (!buffer) {
          throw new Error("Empty file reader buffer.");
        }

        const data = new Uint8Array(buffer as ArrayBuffer);
        // cellDates: true allows reading dates automatically as JS Date objects
        const workbook = XLSX.read(data, { type: "array", cellDates: true });
        
        if (workbook.SheetNames.length === 0) {
          throw new Error("Excel sheet contains no worksheets.");
        }

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (rows.length === 0) {
          throw new Error("No data records found in Excel sheet.");
        }

        const importedMembers: Array<{ name: string; role: string }> = [];
        const importedLogs: ParsedSummary["logs"] = [];
        let existingMembersCount = 0;

        // Map column names robustly
        rows.forEach((row: any) => {
          let name = "";
          let role = "";
          let dateStr = "";
          let ticketing = 0;
          let nonTicketing = 0;
          let notes = "";

          Object.keys(row).forEach((key) => {
            const normKey = key.trim().toLowerCase().replace(/[\s_-]/g, "");
            const value = row[key];

            if (
              normKey.includes("member") || 
              normKey.includes("resource") || 
              normKey === "name" || 
              normKey.includes("engineer") ||
              normKey.includes("staff")
            ) {
              name = String(value).trim();
            } else if (
              normKey.includes("role") || 
              normKey.includes("title") || 
              normKey.includes("position") || 
              normKey.includes("job")
            ) {
              role = String(value).trim();
            } else if (normKey.includes("date") || normKey === "day") {
              dateStr = formatDateVal(value);
            } else if (
              normKey.includes("ticketing") || 
              normKey === "ticket" || 
              normKey === "support" || 
              normKey === "direct"
            ) {
              ticketing = parseFloat(value) || 0;
            } else if (
              normKey.includes("nonticketing") || 
              normKey.includes("admin") || 
              normKey.includes("meeting") || 
              normKey.includes("internal") || 
              normKey.includes("other") || 
              normKey.includes("nonticket")
            ) {
              nonTicketing = parseFloat(value) || 0;
            } else if (
              normKey.includes("note") || 
              normKey.includes("comment") || 
              normKey.includes("desc")
            ) {
              notes = String(value).trim();
            }
          });

          // Only import rows that have a valid name and date
          if (name && dateStr) {
            // Check if member already exists in current database
            const existsInDb = existingTeam.some(
              (m) => m.name.toLowerCase() === name.toLowerCase()
            );

            // Track unique new members discovered inside this sheet
            const alreadyDiscoveredNew = importedMembers.some(
              (m) => m.name.toLowerCase() === name.toLowerCase()
            );

            if (!existsInDb) {
              if (!alreadyDiscoveredNew) {
                importedMembers.push({
                  name,
                  role: role || "Software Engineer"
                });
              }
            } else {
              existingMembersCount++;
            }

            importedLogs.push({
              memberName: name,
              date: dateStr,
              ticketingHours: parseFloat(ticketing.toFixed(1)),
              nonTicketingHours: parseFloat(nonTicketing.toFixed(1)),
              notes: notes || undefined
            });
          }
        });

        if (importedLogs.length === 0) {
          throw new Error("Could not parse any valid logs. Ensure columns resemble 'Team Member' and 'Date'.");
        }

        setParsedData({
          newMembers: importedMembers,
          existingMembersCount: existingTeam.length,
          totalLogsCount: importedLogs.length,
          logs: importedLogs
        });
      } catch (err: any) {
        setError(err.message || "An error occurred parsing the excel file.");
      } finally {
        setLoading(false);
      }
    };

    reader.onerror = () => {
      setError("File reading error.");
      setLoading(false);
    };

    reader.readAsArrayBuffer(file);
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleApply = () => {
    if (!parsedData) return;

    onBulkImport(parsedData.newMembers, parsedData.logs);
    setSuccess(
      `Successfully imported ${parsedData.newMembers.length} new team members and ${parsedData.logs.length} effort logs!`
    );
    setParsedData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col space-y-4" id="excel-import-section">
      <div>
        <h4 className="text-base font-semibold text-slate-800 flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
          <span>Excel Spreadsheet Import</span>
        </h4>
        <p className="text-xs text-slate-500 mt-1">
          Upload historical daily effort logs. This will auto-register new team members and sync their effort diaries.
        </p>
      </div>

      {/* Drag & Drop zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
          dragActive 
            ? "border-emerald-500 bg-emerald-50/30" 
            : "border-slate-300 hover:border-emerald-500 hover:bg-slate-50/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleChange}
          className="hidden"
        />
        
        {loading ? (
          <div className="space-y-2">
            <Loader2 className="h-8 w-8 text-emerald-600 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-700">Parsing spreadsheet records...</p>
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="h-8 w-8 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-700">
              Drag & drop Excel sheet or <span className="text-emerald-600 hover:underline">browse</span>
            </p>
            <p className="text-[10px] text-slate-400 font-medium">
              Supports .xlsx, .xls, and .csv formats
            </p>
          </div>
        )}
      </div>

      {/* Action triggers */}
      <div className="flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="flex-1 flex items-center justify-center gap-1.5 px-3.5 py-2 border border-slate-200 text-slate-600 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download Template</span>
        </button>
      </div>

      {/* Error Output */}
      {error && (
        <div className="flex items-start gap-2 bg-rose-50 border border-rose-100 p-3 rounded-lg text-xs text-rose-800 font-semibold">
          <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Success Output */}
      {success && (
        <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-100 p-3 rounded-lg text-xs text-emerald-800 font-semibold">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* Pre-commit Summary & Validation Display */}
      {parsedData && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Spreadsheet Summary</h5>
            <button
              onClick={() => setParsedData(null)}
              className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-1 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Discovered New Members:</span>
              <span className="font-bold text-emerald-600">{parsedData.newMembers.length} members</span>
            </div>
            
            {parsedData.newMembers.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-2 max-h-20 overflow-y-auto mt-1 space-y-1">
                {parsedData.newMembers.map((m, idx) => (
                  <div key={idx} className="flex justify-between text-[10px] text-slate-500">
                    <span className="font-semibold text-slate-700">{m.name}</span>
                    <span className="italic">{m.role}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between mt-2">
              <span>Total Logs to Parse:</span>
              <span className="font-bold text-slate-800">{parsedData.totalLogsCount} logs</span>
            </div>
            <div className="text-[10px] text-slate-400">
              * Note: Logs matching existing members and dates will be merged or updated automatically.
            </div>
          </div>

          <button
            onClick={handleApply}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 text-xs font-bold tracking-wide transition-all shadow-sm active:scale-[0.98] cursor-pointer"
          >
            Apply and Sync {parsedData.totalLogsCount} Records
          </button>
        </div>
      )}
    </div>
  );
}
