import React, { useMemo, useState } from "react";
import { 
  Download, Calendar, AlertTriangle, CheckCircle, TrendingUp, Search, Info, HelpCircle 
} from "lucide-react";
import { TeamMember, EffortLog } from "../types";
import { getWeeklyReport, getWorkWeekDates, formatDayName, formatDateLabel, convertReportToCSV } from "../utils";

interface WeeklyReportProps {
  logs: EffortLog[];
  team: TeamMember[];
  selectedWeek: string;
}

export default function WeeklyReport({ logs, team, selectedWeek }: WeeklyReportProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const weekDates = useMemo(() => {
    return getWorkWeekDates(selectedWeek);
  }, [selectedWeek]);

  const reportRows = useMemo(() => {
    return getWeeklyReport(logs, team, selectedWeek);
  }, [logs, team, selectedWeek]);

  // Filter based on search term
  const filteredRows = useMemo(() => {
    if (!searchTerm) return reportRows;
    const lower = searchTerm.toLowerCase();
    return reportRows.filter(
      r => r.memberName.toLowerCase().includes(lower) || r.role.toLowerCase().includes(lower)
    );
  }, [reportRows, searchTerm]);

  // Overall aggregates for the week
  const aggregateMetrics = useMemo(() => {
    if (reportRows.length === 0) return { totalHours: 0, avgUtil: 0, totalTicketing: 0, overtimeCount: 0 };
    
    const totalHours = reportRows.reduce((sum, r) => sum + r.totalHours, 0);
    const totalTicketing = reportRows.reduce((sum, r) => sum + r.totalTicketing, 0);
    const totalCapacity = reportRows.length * 40;
    const avgUtil = totalCapacity > 0 ? Math.round((totalHours / totalCapacity) * 100) : 0;
    const overtimeCount = reportRows.filter(r => r.hasOvertime).length;

    return {
      totalHours,
      avgUtil,
      totalTicketing,
      overtimeCount
    };
  }, [reportRows]);

  // CSV Exporter Action
  const handleCSVExport = () => {
    const csvContent = convertReportToCSV(reportRows, weekDates);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `team-utilization-report-${selectedWeek}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Exporter Action
  const handleJSONExport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(reportRows, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `team-utilization-data-${selectedWeek}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.removeChild(downloadAnchor);
  };

  return (
    <div className="space-y-6" id="weekly-report-tab">
      
      {/* Search & Export Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" />
          </span>
          <input
            type="text"
            placeholder="Search team or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          <button
            onClick={handleJSONExport}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 border border-slate-200 text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Raw JSON</span>
          </button>
          
          <button
            onClick={handleCSVExport}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV Report</span>
          </button>
        </div>

      </div>

      {/* Grid Summary Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Table header meta info */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span>Weekly Roll-up Table</span>
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Week of <strong className="text-slate-700">{selectedWeek}</strong> (Monday to Friday)
            </p>
          </div>

          <div className="flex gap-4 text-xs font-semibold text-slate-600">
            <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1">
              Team load: <strong className="text-blue-600">{aggregateMetrics.avgUtil}%</strong>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1">
              Active flags: <strong className="text-amber-600">{aggregateMetrics.overtimeCount} members</strong>
            </div>
          </div>
        </div>

        {/* Primary Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/20 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-4 px-5">Team Member</th>
                {weekDates.map(date => (
                  <th key={date} className="py-4 px-3 text-center min-w-[100px]">
                    <div>{formatDayName(date)}</div>
                    <div className="text-[9px] text-slate-400 font-medium mt-0.5">{formatDateLabel(date)}</div>
                  </th>
                ))}
                <th className="py-4 px-4 text-center">Totals</th>
                <th className="py-4 px-4 text-center">Util %</th>
                <th className="py-4 px-4 text-center">Efficiency %</th>
                <th className="py-4 px-5 text-right">Overtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No matching records found for search filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map(row => {
                  const util = row.utilizationPercentage;
                  
                  // Color code utilization rates
                  let utilColor = "bg-blue-50 text-blue-700 border-blue-100";
                  if (util > 100) {
                    utilColor = "bg-amber-50 text-amber-700 border-amber-100";
                  } else if (util < 60) {
                    utilColor = "bg-slate-100 text-slate-500 border-slate-200";
                  }

                  return (
                    <tr key={row.memberId} className="hover:bg-slate-50/50 transition-colors">
                      {/* Member Info */}
                      <td className="py-4 px-5">
                        <div className="font-bold text-slate-800">{row.memberName}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{row.role}</div>
                      </td>

                      {/* Mon to Fri Days */}
                      {weekDates.map(date => {
                        const day = row.dailyHours[date] || { ticketing: 0, nonTicketing: 0, total: 0 };
                        const isOver = day.total > 8;

                        return (
                          <td key={date} className="py-4 px-3 text-center">
                            {day.total > 0 ? (
                              <div className="inline-block">
                                <div className={`font-mono font-bold text-xs ${isOver ? "text-amber-600" : "text-slate-800"}`}>
                                  {day.total} hrs
                                </div>
                                <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 mt-0.5">
                                  <span className="text-blue-600 font-semibold" title="Ticketing">{day.ticketing}t</span>
                                  <span>/</span>
                                  <span className="text-slate-500" title="Non-ticketing">{day.nonTicketing}n</span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-300 font-medium font-mono">-</span>
                            )}
                          </td>
                        );
                      })}

                      {/* Total Hours */}
                      <td className="py-4 px-4 text-center">
                        <div className="font-mono font-bold text-slate-900">{row.totalHours} hrs</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">
                          {row.totalTicketing}t / {row.totalNonTicketing}n
                        </div>
                      </td>

                      {/* Utilization % */}
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-block px-2 py-1 rounded-lg border text-xs font-bold font-mono ${utilColor}`}>
                          {util}%
                        </span>
                      </td>

                      {/* Direct Efficiency Ratio */}
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <TrendingUp className="h-3 w-3 text-blue-500 shrink-0" />
                          <span className="font-mono font-bold text-blue-700">{row.efficiencyPercentage}%</span>
                        </div>
                        <span className="text-[9px] text-slate-400 font-medium mt-0.5 block">Direct efforts</span>
                      </td>

                      {/* Overtime Alerts */}
                      <td className="py-4 px-5 text-right font-medium">
                        {row.hasOvertime ? (
                          <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-100 px-2 py-1 rounded-lg">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                            <span className="font-mono text-xs font-bold">+{row.overtimeHours}h</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1 rounded-lg">
                            <CheckCircle className="h-3.5 w-3.5 text-blue-500" />
                            <span className="text-[10px] font-bold">Regular</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Capacity & Logic Explanation */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex gap-4">
        <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs text-slate-600">
          <h5 className="font-bold text-slate-800">Understanding Operational Utilization Calculations</h5>
          <p>
            <strong>Standard Workload:</strong> Built on an eight-hour daily capacity across 5 work days a week (totaling 40 working hours).
          </p>
          <p>
            <strong>Effort Breakdown:</strong> Sum of <span className="text-blue-600 font-semibold">Ticketing efforts</span> (direct request queues) and <span className="text-slate-500 font-semibold">Non-ticketing efforts</span> (meetings, training, administrative upkeep).
          </p>
          <p>
            <strong>Overtime:</strong> Triggers whenever a user logs more than 8.0 combined hours on any single date. These overflow hours are compiled individually to flag potential workload distribution issues.
          </p>
        </div>
      </div>

    </div>
  );
}
