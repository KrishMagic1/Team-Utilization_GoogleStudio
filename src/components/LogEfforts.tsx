import React, { useState, useMemo } from "react";
import { 
  Calendar, Clock, User, Plus, Trash2, Edit2, AlertCircle, Sparkles, Check, CheckCircle2 
} from "lucide-react";
import { TeamMember, EffortLog } from "../types";
import { formatDayName, formatDateLabel } from "../utils";

interface LogEffortsProps {
  logs: EffortLog[];
  team: TeamMember[];
  onAddLog: (log: Omit<EffortLog, "id">) => void;
  onUpdateLog: (id: string, log: Partial<EffortLog>) => void;
  onDeleteLog: (id: string) => void;
  selectedWeek: string;
}

export default function LogEfforts({
  logs,
  team,
  onAddLog,
  onUpdateLog,
  onDeleteLog,
  selectedWeek
}: LogEffortsProps) {
  // Input form state
  const [memberId, setMemberId] = useState<string>(team[0]?.id || "");
  const [date, setDate] = useState<string>(() => {
    // Default to the Monday or current weekday of selected week
    return selectedWeek;
  });
  const [ticketingStr, setTicketingStr] = useState<string>("6.0");
  const [nonTicketingStr, setNonTicketingStr] = useState<string>("1.5");
  const [notes, setNotes] = useState<string>("");

  // Edit State
  const [editingLogId, setEditingLogId] = useState<string | null>(null);

  // Success indicator state
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  // Parse hours safely
  const ticketingHours = parseFloat(ticketingStr) || 0;
  const nonTicketingHours = parseFloat(nonTicketingStr) || 0;
  const totalHours = ticketingHours + nonTicketingHours;
  const utilization = Math.round((totalHours / 8) * 100);

  // Filter logs for visual list: show recent logs for selected member/week
  const filteredLogs = useMemo(() => {
    return logs
      .filter(log => {
        // filter by the active team member or date range if needed
        return log.memberId === memberId;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [logs, memberId]);

  // Handle Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !date) return;

    const payload = {
      memberId,
      date,
      ticketingHours,
      nonTicketingHours,
      notes: notes.trim() || undefined
    };

    if (editingLogId) {
      onUpdateLog(editingLogId, payload);
      setEditingLogId(null);
    } else {
      // Check if log already exists for this member and date to update instead
      const existingLog = logs.find(l => l.memberId === memberId && l.date === date);
      if (existingLog) {
        if (confirm(`A log already exists for this team member on ${date}. Would you like to overwrite it?`)) {
          onUpdateLog(existingLog.id, payload);
        } else {
          return;
        }
      } else {
        onAddLog(payload);
      }
    }

    // Show temporary success feedback
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);

    // Reset inputs but preserve date/member for convenience
    setTicketingStr("6.0");
    setNonTicketingStr("1.5");
    setNotes("");
  };

  // Select log for editing
  const handleEditSelect = (log: EffortLog) => {
    setEditingLogId(log.id);
    setMemberId(log.memberId);
    setDate(log.date);
    setTicketingStr(log.ticketingHours.toString());
    setNonTicketingStr(log.nonTicketingHours.toString());
    setNotes(log.notes || "");
  };

  // Helper quick-add buttons
  const adjustTicketing = (amt: number) => {
    const val = Math.max(0, ticketingHours + amt);
    setTicketingStr(val.toFixed(1));
  };

  const adjustNonTicketing = (amt: number) => {
    const val = Math.max(0, nonTicketingHours + amt);
    setNonTicketingStr(val.toFixed(1));
  };

  const selectedMemberObj = team.find(m => m.id === memberId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="log-efforts-tab">
      
      {/* Log Form Column */}
      <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-6 shadow-xs h-fit">
        <div className="flex items-center justify-between mb-5">
          <h4 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-600" />
            <span>{editingLogId ? "Edit Effort Log" : "Log Daily Efforts"}</span>
          </h4>
          {editingLogId && (
            <button 
              onClick={() => {
                setEditingLogId(null);
                setTicketingStr("6.0");
                setNonTicketingStr("1.5");
                setNotes("");
              }}
              className="text-xs text-slate-500 hover:text-slate-800 underline font-medium cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Team Member Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span>Team Member</span>
            </label>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              required
            >
              <option value="" disabled>Choose member...</option>
              {team.map(member => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Work Date</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              required
            />
            {date && (
              <p className="text-[11px] text-slate-400 mt-1 font-medium">
                Day of week: <span className="text-slate-700">{formatDayName(date)} ({formatDateLabel(date)})</span>
              </p>
            )}
          </div>

          {/* Effort Hours Section */}
          <div className="grid grid-cols-2 gap-3.5">
            
            {/* Ticketing Efforts */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Ticketing Hours
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={ticketingStr}
                  onChange={(e) => setTicketingStr(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-blue-700 text-center focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  required
                />
              </div>
              <div className="mt-1.5 flex gap-1 justify-center">
                <button type="button" onClick={() => adjustTicketing(-1)} className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded cursor-pointer">-1h</button>
                <button type="button" onClick={() => adjustTicketing(-0.5)} className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded cursor-pointer">-0.5</button>
                <button type="button" onClick={() => adjustTicketing(0.5)} className="text-[10px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-0.5 rounded cursor-pointer">+0.5</button>
                <button type="button" onClick={() => adjustTicketing(1)} className="text-[10px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 px-2 py-0.5 rounded cursor-pointer">+1h</button>
              </div>
            </div>

            {/* Non-Ticketing Efforts */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Non-Ticketing Hours
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  value={nonTicketingStr}
                  onChange={(e) => setNonTicketingStr(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-slate-700 text-center focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  required
                />
              </div>
              <div className="mt-1.5 flex gap-1 justify-center">
                <button type="button" onClick={() => adjustNonTicketing(-1)} className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded cursor-pointer">-1h</button>
                <button type="button" onClick={() => adjustNonTicketing(-0.5)} className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded cursor-pointer">-0.5</button>
                <button type="button" onClick={() => adjustNonTicketing(0.5)} className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded cursor-pointer">+0.5</button>
                <button type="button" onClick={() => adjustNonTicketing(1)} className="text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded cursor-pointer">+1h</button>
              </div>
            </div>

          </div>

          {/* Notes (Optional) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Task Notes <span className="text-slate-400 text-[10px] font-normal">(Optional)</span>
            </label>
            <textarea
              placeholder="Meetings, tickets fixed, downtime..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all h-16 resize-none"
            />
          </div>

          {/* Real-time Utilization Indicator Block */}
          <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-500">Daily Logged:</span>
              <span className="font-mono font-bold text-slate-900">{totalHours} hrs</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-500">Utilization Rate (8h Base):</span>
              <span className={`font-mono font-bold ${utilization > 100 ? "text-amber-600 font-bold" : "text-blue-600 font-bold"}`}>
                {utilization}%
              </span>
            </div>

            {/* Overtime Alert Flag */}
            {totalHours > 8 ? (
              <div className="flex items-start gap-1.5 bg-amber-50 text-amber-800 p-2 rounded-lg text-[10px] font-semibold mt-2 border border-amber-100/50">
                <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>Overtime Detected: Over standard 8h capacity (+{(totalHours - 8).toFixed(1)} hrs logged). This will flag on dashboard indicators.</span>
              </div>
            ) : totalHours > 0 ? (
              <div className="flex items-start gap-1.5 bg-blue-50 text-blue-700 p-2 rounded-lg text-[10px] font-semibold mt-2 border border-blue-100/50">
                <Check className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                <span>Fits daily limit perfectly ({totalHours}h / 8h capacity)</span>
              </div>
            ) : null}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-2.5 text-xs font-bold tracking-wide transition-all shadow-sm active:scale-[0.98] cursor-pointer"
          >
            {editingLogId ? "Save Changes" : "Save Effort Log"}
          </button>

          {/* Success Alerts */}
          {showSuccess && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-xs text-emerald-800 font-semibold text-center justify-center animate-fade-in">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Log synchronized successfully!</span>
            </div>
          )}
        </form>
      </div>

      {/* Log Feed List Column */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* User Card Focus */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm ${selectedMemberObj?.avatarColor || "bg-blue-600"}`}>
              {selectedMemberObj?.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div>
              <h5 className="text-sm font-bold text-slate-800">{selectedMemberObj?.name || "No Member Selected"}</h5>
              <p className="text-xs text-slate-500 mt-0.5">{selectedMemberObj?.role || "Select a team member to manage efforts"}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">Historical Logs</span>
            <span className="font-mono text-xs font-semibold text-blue-600 mt-0.5 block">{filteredLogs.length} days logged</span>
          </div>
        </div>

        {/* List of Logs */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Logs for {selectedMemberObj?.name || "Selected Member"}
            </h4>
            <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded">All Weeks History</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-[420px] pr-1">
            {filteredLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <Clock className="h-10 w-10 text-slate-300 mb-2" />
                <h5 className="text-xs font-semibold text-slate-700">No efforts logged</h5>
                <p className="text-[11px] text-slate-400 mt-0.5 max-w-xs">Use the logger on the left to submit ticketing and non-ticketing hours for this team member.</p>
              </div>
            ) : (
              filteredLogs.map(log => {
                const dayTotal = log.ticketingHours + log.nonTicketingHours;
                const isOver = dayTotal > 8;
                return (
                  <div 
                    key={log.id} 
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row justify-between sm:items-center gap-3 hover:shadow-xs transition-shadow ${isOver ? "bg-amber-50/20 border-amber-100/60" : "bg-white border-slate-200"}`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{formatDayName(log.date)} • {formatDateLabel(log.date)}</span>
                        <span className="text-[10px] font-mono font-medium text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">
                          {log.date}
                        </span>
                        {isOver && (
                          <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded shrink-0 border border-amber-200/50">
                            Overtime Flagged
                          </span>
                        )}
                      </div>
                      
                      {/* Effort breakdown row */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="text-blue-600 font-medium flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                          Ticketing: <strong>{log.ticketingHours} hrs</strong>
                        </span>
                        <span className="text-slate-500 font-medium flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                          Non-Ticketing: <strong>{log.nonTicketingHours} hrs</strong>
                        </span>
                        <span className="text-slate-700 font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                          Total: {dayTotal} hrs
                        </span>
                      </div>

                      {log.notes && (
                        <p className="text-[11px] text-slate-500 italic mt-1 line-clamp-1 border-l-2 border-slate-200 pl-2">
                          "{log.notes}"
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                      <button
                        onClick={() => handleEditSelect(log)}
                        className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                        title="Edit entry"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete the effort log for ${log.date}?`)) {
                            onDeleteLog(log.id);
                          }
                        }}
                        className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
