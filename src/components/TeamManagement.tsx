import React, { useState } from "react";
import { Users, Plus, Trash2, ShieldAlert, Sparkles, UserPlus } from "lucide-react";
import { TeamMember } from "../types";
import ExcelImport from "./ExcelImport";

interface TeamManagementProps {
  team: TeamMember[];
  onAddMember: (member: Omit<TeamMember, "id">) => void;
  onDeleteMember: (id: string) => void;
  onBulkImport?: (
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

const PRESET_ROLES = [
  "Engineer",
  "Senior Engineer",
  "Support Specialist",
  "Support Lead",
  "DevOps Engineer",
  "QA Analyst",
  "Product Owner",
  "Scrum Master"
];

export default function TeamManagement({
  team,
  onAddMember,
  onDeleteMember,
  onBulkImport
}: TeamManagementProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState(PRESET_ROLES[0]);
  const [customRole, setCustomRole] = useState("");
  const [useCustomRole, setUseCustomRole] = useState(false);
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddMember({
      name: name.trim(),
      role: useCustomRole ? customRole.trim() : role,
      avatarColor
    });

    // Reset Form
    setName("");
    setCustomRole("");
    setUseCustomRole(false);
    // Cycle avatar color for variety
    const nextIndex = (AVATAR_COLORS.indexOf(avatarColor) + 1) % AVATAR_COLORS.length;
    setAvatarColor(AVATAR_COLORS[nextIndex]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="team-mgmt-tab">
      
      {/* Add Member Column */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h4 className="text-base font-semibold text-slate-800 flex items-center gap-2 mb-5">
            <UserPlus className="h-5 w-5 text-blue-600" />
            <span>Add Team Member</span>
          </h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                required
              />
            </div>

            {/* Role Choice */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Team Role
                </label>
                <button
                  type="button"
                  onClick={() => setUseCustomRole(!useCustomRole)}
                  className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  {useCustomRole ? "Use Presets" : "Custom Role"}
                </button>
              </div>

              {useCustomRole ? (
                <input
                  type="text"
                  placeholder="e.g. Lead Technical Engineer"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  required
                />
              ) : (
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
                >
                  {PRESET_ROLES.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Avatar Color Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Color Accent
              </label>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAvatarColor(color)}
                    className={`w-8 h-8 rounded-full ${color} transition-all duration-100 flex items-center justify-center shrink-0 cursor-pointer ${avatarColor === color ? 'ring-4 ring-blue-500/30 border-2 border-white' : 'hover:scale-105'}`}
                  />
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-xs font-bold tracking-wide transition-all shadow-sm active:scale-[0.98] mt-2 cursor-pointer"
            >
              Create Roster Record
            </button>
          </form>
        </div>

        {onBulkImport && (
          <ExcelImport existingTeam={team} onBulkImport={onBulkImport} />
        )}
      </div>

      {/* Roster List Column */}
      <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col min-h-[400px]">
        <div className="flex justify-between items-center mb-5">
          <h4 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <span>Active Team Roster</span>
          </h4>
          <span className="text-xs font-mono font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
            {team.length} Members total
          </span>
        </div>

        <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[450px] pr-1">
          {team.map(member => (
            <div
              key={member.id}
              className="p-4 border border-slate-200 rounded-xl flex items-center justify-between hover:shadow-xs transition-shadow bg-slate-50/20"
            >
              <div className="flex items-center gap-3.5">
                {/* Initials Avatar */}
                <div className={`w-11 h-11 rounded-full text-white font-extrabold text-sm flex items-center justify-center ${member.avatarColor}`}>
                  {member.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h5 className="text-sm font-bold text-slate-800">{member.name}</h5>
                  <p className="text-xs text-slate-500 mt-0.5">{member.role}</p>
                </div>
              </div>

              {/* Actions */}
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${member.name} from the roster? This will NOT delete their historic effort logs, but they will be removed from future selection options.`)) {
                    onDeleteMember(member.id);
                  }
                }}
                className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-xl transition-colors cursor-pointer"
                title="Remove Member"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Warning Policy */}
        <div className="mt-4 p-3 bg-amber-50/50 border border-amber-100 rounded-xl text-[11px] text-amber-800 flex gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p>
            Deleting a member cleans up the selection roster dropdowns. Historic logs logged under their unique ID remain fully retained in local memory for dashboard trend calculations.
          </p>
        </div>

      </div>

    </div>
  );
}
