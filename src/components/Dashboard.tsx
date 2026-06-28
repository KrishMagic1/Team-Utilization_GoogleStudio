import React, { useMemo } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, ComposedChart, Line
} from "recharts";
import { 
  Users, Clock, TrendingUp, AlertTriangle, CheckCircle, HelpCircle, ArrowUpRight, ShieldAlert 
} from "lucide-react";
import { TeamMember, EffortLog, WeeklyReportRow } from "../types";
import { getWeeklyReport, getWorkWeekDates, formatDateLabel, formatDayName } from "../utils";

interface DashboardProps {
  logs: EffortLog[];
  team: TeamMember[];
  selectedWeek: string;
}

export default function Dashboard({ logs, team, selectedWeek }: DashboardProps) {
  // Compute weekly report row metrics for the current active week
  const reportRows = useMemo(() => {
    return getWeeklyReport(logs, team, selectedWeek);
  }, [logs, team, selectedWeek]);

  // General KPIs and Totals computed dynamically
  const kpis = useMemo(() => {
    if (reportRows.length === 0) {
      return { 
        avgUtil: 0, 
        totalOvertime: 0, 
        overtimeCount: 0, 
        avgEfficiency: 0, 
        totalHours: 0,
        totalTicketing: 0,
        totalNonTicketing: 0,
        totalCapacity: 0
      };
    }

    const totalHours = reportRows.reduce((sum, r) => sum + r.totalHours, 0);
    const totalTicketing = reportRows.reduce((sum, r) => sum + r.totalTicketing, 0);
    const totalNonTicketing = reportRows.reduce((sum, r) => sum + r.totalNonTicketing, 0);
    const totalCapacity = reportRows.length * 40; // 40h per person per week
    const avgUtil = totalCapacity > 0 ? Math.round((totalHours / totalCapacity) * 100) : 0;

    const totalOvertime = reportRows.reduce((sum, r) => sum + r.overtimeHours, 0);
    const overtimeCount = reportRows.filter(r => r.hasOvertime).length;

    const avgEfficiency = reportRows.reduce((sum, r) => sum + r.efficiencyPercentage, 0) / reportRows.length;

    return {
      avgUtil,
      totalOvertime: parseFloat(totalOvertime.toFixed(1)),
      overtimeCount,
      avgEfficiency: Math.round(avgEfficiency),
      totalHours,
      totalTicketing: parseFloat(totalTicketing.toFixed(1)),
      totalNonTicketing: parseFloat(totalNonTicketing.toFixed(1)),
      totalCapacity
    };
  }, [reportRows]);

  // Aggregate daily data for Chart 1: Daily Team Utilization (Ticketing vs Non-Ticketing)
  const dailyChartData = useMemo(() => {
    const dates = getWorkWeekDates(selectedWeek);
    
    return dates.map(date => {
      let ticketing = 0;
      let nonTicketing = 0;
      
      logs.forEach(log => {
        if (log.date === date) {
          ticketing += log.ticketingHours;
          nonTicketing += log.nonTicketingHours;
        }
      });

      const total = ticketing + nonTicketing;
      const capacity = team.length * 8; // 8 hours capacity per person per day
      const utilization = capacity > 0 ? Math.round((total / capacity) * 100) : 0;

      return {
        date,
        dayName: formatDayName(date),
        displayDate: formatDateLabel(date),
        "Ticketing (hrs)": parseFloat(ticketing.toFixed(1)),
        "Non-Ticketing (hrs)": parseFloat(nonTicketing.toFixed(1)),
        "Team Utilization (%)": utilization
      };
    });
  }, [logs, team, selectedWeek]);

  // Overtime Alert Feed
  const overtimeAlerts = useMemo(() => {
    const alerts: Array<{ memberName: string; date: string; dayName: string; totalHours: number; overtime: number }> = [];
    const dates = getWorkWeekDates(selectedWeek);

    team.forEach(member => {
      dates.forEach(date => {
        const log = logs.find(l => l.memberId === member.id && l.date === date);
        if (log) {
          const total = log.ticketingHours + log.nonTicketingHours;
          if (total > 8) {
            alerts.push({
              memberName: member.name,
              date,
              dayName: formatDayName(date),
              totalHours: total,
              overtime: parseFloat((total - 8).toFixed(1))
            });
          }
        }
      });
    });

    return alerts.sort((a, b) => b.overtime - a.overtime);
  }, [logs, team, selectedWeek]);

  return (
    <div className="space-y-6" id="dashboard-tab">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* KPI 1: Total Capacity */}
        <div id="kpi-capacity" className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Capacity</p>
            <h3 className="text-2xl font-bold text-slate-900">
              {kpis.totalCapacity}h <span className="text-sm font-normal text-slate-400 uppercase">/ Week</span>
            </h3>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(kpis.avgUtil, 100)}%` }}
              />
            </div>
            <p className="text-[10px] mt-1 text-slate-500 font-bold uppercase tracking-wider">
              {kpis.avgUtil}% utilized in active week
            </p>
          </div>
        </div>

        {/* KPI 2: Ticketing Effort */}
        <div id="kpi-ticketing" className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Ticketing Effort</p>
            <h3 className="text-2xl font-bold text-slate-900">{kpis.totalTicketing}h</h3>
          </div>
          <div className="mt-4">
            <p className="text-xs text-blue-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
              {kpis.avgEfficiency}% Operational Focus Ratio
            </p>
          </div>
        </div>

        {/* KPI 3: Non-Ticketing Effort */}
        <div id="kpi-non-ticketing" className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Non-Ticketing</p>
            <h3 className="text-2xl font-bold text-slate-900">{kpis.totalNonTicketing}h</h3>
          </div>
          <div className="mt-4">
            <p className="text-xs text-slate-500 font-medium">
              Internal upkeep, meetings & admin
            </p>
          </div>
        </div>

        {/* KPI 4: Overtime Alerts */}
        <div 
          id="kpi-overtime-alerts" 
          className={`bg-white border rounded-xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between border-l-4 ${kpis.overtimeCount > 0 ? "border-l-amber-500 border-slate-200" : "border-slate-200"}`}
        >
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Overtime Alerts</p>
            <h3 className="text-2xl font-bold text-slate-900">
              {kpis.overtimeCount} <span className="text-sm font-normal text-slate-400">Flags</span>
            </h3>
          </div>
          <div className="mt-4">
            {kpis.overtimeCount > 0 ? (
              <p className="text-xs text-amber-600 font-bold uppercase tracking-wider flex items-center gap-1 animate-pulse">
                ⚠️ Requires Attention
              </p>
            ) : (
              <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider flex items-center gap-1">
                ✓ All loads optimal
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Main Charts & Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Utilization Trends Chart */}
        <div id="chart-utilization-trends" className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-base font-semibold text-slate-800">Daily Effort Distribution & Utilization</h4>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-wider">Mon-Fri Capacity Tracker</span>
            </div>
            <p className="text-xs text-slate-500 mb-6">Stacked bars show total team hours (ticketing vs admin/non-ticketing). Line plots aggregate percentage utilization against standard capacity.</p>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="displayDate" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Effort Hours', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 10 } }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 150]} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} label={{ value: 'Utilization %', angle: 90, position: 'insideRight', style: { fill: '#94a3b8', fontSize: 10 } }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#ffffff", borderRadius: "8px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)" }}
                  labelClassName="font-bold text-slate-800 text-xs"
                />
                <Legend iconType="rect" iconSize={10} wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                <Bar yAxisId="left" dataKey="Ticketing (hrs)" stackId="efforts" fill="#2563eb" radius={[0, 0, 0, 0]} />
                <Bar yAxisId="left" dataKey="Non-Ticketing (hrs)" stackId="efforts" fill="#94a3b8" opacity={0.3} radius={[2, 2, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="Team Utilization (%)" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overtime Alerts and Capacity Flagging Panel */}
        <div id="overtime-alerts-panel" className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="mb-4">
            <h4 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              <span>Capacity Flags & Overtime</span>
            </h4>
            <p className="text-xs text-slate-500 mt-1">Real-time indicators triggering when daily efforts exceed the standard 8-hour working limit.</p>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[290px] pr-1 space-y-3 custom-scrollbar">
            {overtimeAlerts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <CheckCircle className="h-10 w-10 text-emerald-500 mb-2" />
                <h5 className="text-xs font-semibold text-slate-700">All Clear!</h5>
                <p className="text-[11px] text-slate-400 mt-0.5">No team member worked past 8 hours in this reporting cycle.</p>
              </div>
            ) : (
              overtimeAlerts.map((alert, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-amber-50/20 rounded-lg border border-amber-100/60 hover:bg-amber-50/50 transition-colors">
                  <div className="p-1 bg-amber-100 text-amber-700 rounded-lg text-xs mt-0.5 font-bold">
                    +{alert.overtime}h
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 truncate">{alert.memberName}</h5>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {alert.dayName} • {formatDateLabel(alert.date)}
                    </p>
                    <p className="text-[10px] text-amber-600 font-semibold mt-1 bg-amber-100/30 inline-block px-1.5 py-0.5 rounded">
                      Logged {alert.totalHours} hrs (Cap: 8h)
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50/60 p-3 rounded-xl text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">Overtime policy:</span> Standardized work rules flags any individual log above 8h as burnout risk, notifying Leads to adjust task distribution.
          </div>
        </div>

      </div>

      {/* Individual Resource Utilization & Efficiency Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Efficiency Trend Breakdown */}
        <div id="efficiency-breakdown" className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="mb-4">
            <h4 className="text-base font-semibold text-slate-800">Resource Efficiency Index</h4>
            <p className="text-xs text-slate-500 mt-0.5">Compares total workload hours vs direct ticketing efforts. High focus scores (75%+) represent high operational ticketing leverage.</p>
          </div>

          <div className="space-y-4">
            {reportRows.map(row => {
              const member = team.find(m => m.id === row.memberId);
              return (
                <div key={row.memberId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${member?.avatarColor || 'bg-slate-400'}`}></div>
                      <span className="font-bold text-slate-800">{row.memberName}</span>
                      <span className="text-slate-400 text-[10px]">({row.role})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{row.totalTicketing} of {row.totalHours} hrs</span>
                      <span className="font-mono font-bold text-blue-600">{row.efficiencyPercentage}%</span>
                    </div>
                  </div>
                  {/* Visual Bar progress */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${row.efficiencyPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Member Utilization Spectrum */}
        <div id="utilization-spectrum" className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="mb-4">
            <h4 className="text-base font-semibold text-slate-800">Utilization Spectrum (40h Work Week)</h4>
            <p className="text-xs text-slate-500 mt-0.5">Weekly capacity utilization. Focuses on balancing efforts across the full team to identify bottlenecked engineers or idle capacity.</p>
          </div>

          <div className="space-y-4">
            {reportRows.map(row => {
              const util = row.utilizationPercentage;
              let barColor = "bg-blue-500";
              let textColor = "text-blue-700";
              let label = "Optimal";

              if (util > 100) {
                barColor = "bg-amber-500";
                textColor = "text-amber-700";
                label = "Overtime";
              } else if (util < 60) {
                barColor = "bg-slate-300";
                textColor = "text-slate-500";
                label = "Under Capacity";
              }

              return (
                <div key={row.memberId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{row.memberName}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${util > 100 ? 'bg-amber-50 text-amber-600 border border-amber-100' : util < 60 ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                        {label}
                      </span>
                      <span className="font-mono font-bold text-slate-900">{util}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`${barColor} h-full rounded-full transition-all duration-500`} 
                      style={{ width: `${Math.min(util, 120)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
