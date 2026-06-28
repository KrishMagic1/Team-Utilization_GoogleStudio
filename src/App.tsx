import React, { useState, useMemo, useEffect } from "react";
import { 
  BarChart2, Calendar, ClipboardList, Users, ArrowLeft, ArrowRight, Clock, ShieldAlert, Sparkles, AlertCircle 
} from "lucide-react";

// Types
import { TeamMember, EffortLog } from "./types";

// Helpers & Persistence
import { 
  getStoredTeam, 
  saveStoredTeam, 
  getStoredLogs, 
  saveStoredLogs, 
  getWeeksInLogs,
  getWorkWeekDates,
  formatDateLabel
} from "./utils";

// Sub-components
import Dashboard from "./components/Dashboard";
import LogEfforts from "./components/LogEfforts";
import WeeklyReport from "./components/WeeklyReport";
import TeamManagement from "./components/TeamManagement";

export default function App() {
  // ---------------------------------------------
  // 1. Initial State Loading from LocalStorage
  // ---------------------------------------------
  const [team, setTeam] = useState<TeamMember[]>(() => getStoredTeam());
  const [logs, setLogs] = useState<EffortLog[]>(() => getStoredLogs());

  // Available unique weeks found in current logs
  const availableWeeks = useMemo(() => {
    const weeks = getWeeksInLogs(logs);
    // If empty for some reason, provide current week Monday
    if (weeks.length === 0) {
      const today = new Date().toISOString().split("T")[0];
      return [today];
    }
    return weeks;
  }, [logs]);

  // Selected week defaults to the newest work week in the database
  const [selectedWeek, setSelectedWeek] = useState<string>(() => {
    const weeks = getWeeksInLogs(getStoredLogs());
    return weeks[0] || "2026-06-22"; // latest mock week
  });

  // Active viewing tab
  const [activeTab, setActiveTab] = useState<"dashboard" | "log" | "report" | "roster">("dashboard");

  // Keep selected week in sync if logs change and the current week gets deleted
  useEffect(() => {
    if (!availableWeeks.includes(selectedWeek) && availableWeeks.length > 0) {
      setSelectedWeek(availableWeeks[0]);
    }
  }, [availableWeeks, selectedWeek]);

  // ---------------------------------------------
  // 2. Effort Logs CRUD Handlers
  // ---------------------------------------------
  const handleAddLog = (newLog: Omit<EffortLog, "id">) => {
    const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const fullLog: EffortLog = { id: logId, ...newLog };
    
    setLogs(prev => {
      const updated = [...prev, fullLog];
      saveStoredLogs(updated);
      return updated;
    });
  };

  const handleUpdateLog = (id: string, updatedFields: Partial<EffortLog>) => {
    setLogs(prev => {
      const updated = prev.map(log => log.id === id ? { ...log, ...updatedFields } : log);
      saveStoredLogs(updated);
      return updated;
    });
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => {
      const updated = prev.filter(log => log.id !== id);
      saveStoredLogs(updated);
      return updated;
    });
  };

  // ---------------------------------------------
  // 3. Team Member CRUD Handlers
  // ---------------------------------------------
  const handleAddMember = (newMember: Omit<TeamMember, "id">) => {
    const memberId = `member_${Date.now()}`;
    const fullMember: TeamMember = { id: memberId, ...newMember };

    setTeam(prev => {
      const updated = [...prev, fullMember];
      saveStoredTeam(updated);
      return updated;
    });
  };

  const handleDeleteMember = (id: string) => {
    setTeam(prev => {
      const updated = prev.filter(m => m.id !== id);
      saveStoredTeam(updated);
      return updated;
    });
  };

  const handleBulkImport = (
    importedMembers: Array<{ name: string; role?: string }>,
    importedLogs: Array<{
      memberName: string;
      date: string;
      ticketingHours: number;
      nonTicketingHours: number;
      notes?: string;
    }>
  ) => {
    const updatedTeam = [...team];
    const memberNameToIdMap: { [key: string]: string } = {};

    // Map existing members
    team.forEach(m => {
      memberNameToIdMap[m.name.trim().toLowerCase()] = m.id;
    });

    const AVATAR_COLORS = [
      "bg-blue-600",
      "bg-emerald-500",
      "bg-amber-500",
      "bg-sky-500",
      "bg-rose-500",
      "bg-teal-500",
      "bg-purple-500",
      "bg-pink-500"
    ];

    // Create new members
    importedMembers.forEach((impM, idx) => {
      const normalizedName = impM.name.trim();
      const lookupKey = normalizedName.toLowerCase();
      if (!lookupKey) return;

      if (!memberNameToIdMap[lookupKey]) {
        const memberId = `member_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`;
        const randomColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
        const newMember: TeamMember = {
          id: memberId,
          name: normalizedName,
          role: impM.role?.trim() || "Software Engineer",
          avatarColor: randomColor
        };
        updatedTeam.push(newMember);
        memberNameToIdMap[lookupKey] = memberId;
      }
    });

    // Create logs
    const newLogsToAppend: EffortLog[] = [];
    importedLogs.forEach((impL, idx) => {
      const lookupKey = impL.memberName.trim().toLowerCase();
      const memberId = memberNameToIdMap[lookupKey];
      if (!memberId) return;

      const logId = `log_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 6)}`;
      newLogsToAppend.push({
        id: logId,
        memberId,
        date: impL.date,
        ticketingHours: impL.ticketingHours,
        nonTicketingHours: impL.nonTicketingHours,
        notes: impL.notes
      });
    });

    // Update Team State and Storage
    setTeam(updatedTeam);
    saveStoredTeam(updatedTeam);

    // Update Logs State and Storage
    setLogs(prev => {
      const merged = [...prev];
      newLogsToAppend.forEach(newL => {
        const existingIdx = merged.findIndex(
          oldL => oldL.memberId === newL.memberId && oldL.date === newL.date
        );
        if (existingIdx >= 0) {
          merged[existingIdx] = {
            ...merged[existingIdx],
            ticketingHours: newL.ticketingHours,
            nonTicketingHours: newL.nonTicketingHours,
            notes: newL.notes || merged[existingIdx].notes
          };
        } else {
          merged.push(newL);
        }
      });
      saveStoredLogs(merged);
      return merged;
    });
  };

  // ---------------------------------------------
  // 4. Week Navigation Helpers
  // ---------------------------------------------
  const handlePrevWeek = () => {
    const currentIndex = availableWeeks.indexOf(selectedWeek);
    if (currentIndex < availableWeeks.length - 1) {
      setSelectedWeek(availableWeeks[currentIndex + 1]);
    } else {
      // Create a brand new week further back (subtract 7 days)
      const currentMon = new Date(selectedWeek);
      currentMon.setDate(currentMon.getDate() - 7);
      const newMonStr = currentMon.toISOString().split("T")[0];
      setSelectedWeek(newMonStr);
    }
  };

  const handleNextWeek = () => {
    const currentIndex = availableWeeks.indexOf(selectedWeek);
    if (currentIndex > 0) {
      setSelectedWeek(availableWeeks[currentIndex - 1]);
    } else {
      // Create a brand new week forward (add 7 days)
      const currentMon = new Date(selectedWeek);
      currentMon.setDate(currentMon.getDate() + 7);
      const newMonStr = currentMon.toISOString().split("T")[0];
      setSelectedWeek(newMonStr);
    }
  };

  // Format selected week label (e.g. "Jun 22, 2026 to Jun 26, 2026")
  const selectedWeekLabel = useMemo(() => {
    const dates = getWorkWeekDates(selectedWeek);
    if (dates.length < 5) return selectedWeek;
    return `${formatDateLabel(dates[0])}, ${new Date(dates[0]).getFullYear()} — ${formatDateLabel(dates[4])}, ${new Date(dates[4]).getFullYear()}`;
  }, [selectedWeek]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased pb-12 flex flex-col">
      
      {/* 1. Header Banner */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-lg italic text-white shadow-sm">
              U
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-white font-display">
                UtilTrack Pro
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">
                Team Operations & Utilization Dashboard
              </p>
            </div>
          </div>

          {/* Week Selector Controls */}
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700/50 p-1 rounded-xl w-full md:w-auto justify-between">
            <button
              onClick={handlePrevWeek}
              className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Previous Week"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            
            <div className="text-center px-4 min-w-[200px]">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Active Period</span>
              <span className="text-xs font-semibold text-white block mt-0.5 whitespace-nowrap">
                {selectedWeekLabel}
              </span>
            </div>

            <button
              onClick={handleNextWeek}
              className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer"
              title="Next Week"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </div>
      </header>

      {/* 2. Main Content Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex-1 w-full space-y-6">
        
        {/* Nav Tabs Bar */}
        <div className="flex border-b border-slate-200 overflow-x-auto gap-1 py-1 no-scrollbar">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wide rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "dashboard" ? "border-blue-600 text-blue-600 bg-blue-50/20" : "border-transparent text-slate-500 hover:text-slate-800"}`}
          >
            <BarChart2 className="h-4 w-4" />
            <span>Operational Dashboard</span>
          </button>
          
          <button
            onClick={() => setActiveTab("log")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wide rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "log" ? "border-blue-600 text-blue-600 bg-blue-50/20" : "border-transparent text-slate-500 hover:text-slate-800"}`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Log Daily Efforts</span>
          </button>

          <button
            onClick={() => setActiveTab("report")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wide rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "report" ? "border-blue-600 text-blue-600 bg-blue-50/20" : "border-transparent text-slate-500 hover:text-slate-800"}`}
          >
            <Calendar className="h-4 w-4" />
            <span>Weekly Roll-up Report</span>
          </button>

          <button
            onClick={() => setActiveTab("roster")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wide rounded-t-xl border-b-2 transition-all cursor-pointer whitespace-nowrap ${activeTab === "roster" ? "border-blue-600 text-blue-600 bg-blue-50/20" : "border-transparent text-slate-500 hover:text-slate-800"}`}
          >
            <Users className="h-4 w-4" />
            <span>Configure Team Roster</span>
          </button>
        </div>

        {/* 3. Render Tab Contents with clean transitions */}
        <div className="min-h-[400px]">
          {activeTab === "dashboard" && (
            <div className="animate-fade-in">
              <Dashboard 
                logs={logs} 
                team={team} 
                selectedWeek={selectedWeek} 
              />
            </div>
          )}

          {activeTab === "log" && (
            <div className="animate-fade-in">
              <LogEfforts 
                logs={logs} 
                team={team} 
                onAddLog={handleAddLog}
                onUpdateLog={handleUpdateLog}
                onDeleteLog={handleDeleteLog}
                selectedWeek={selectedWeek}
              />
            </div>
          )}

          {activeTab === "report" && (
            <div className="animate-fade-in">
              <WeeklyReport 
                logs={logs} 
                team={team} 
                selectedWeek={selectedWeek} 
              />
            </div>
          )}

          {activeTab === "roster" && (
            <div className="animate-fade-in">
              <TeamManagement 
                team={team} 
                onAddMember={handleAddMember}
                onDeleteMember={handleDeleteMember}
                onBulkImport={handleBulkImport}
              />
            </div>
          )}
        </div>

      </main>

      {/* 4. Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-200 w-full flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500 font-medium">
        <div>
          © 2026 UtilTrack Pro • Formulated for eight-hour capacities
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-blue-600" />
          <span>Calculations synced with daily 5-day cycle standard</span>
        </div>
      </footer>

    </div>
  );
}
