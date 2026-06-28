import { TeamMember, EffortLog, WeeklyReportRow } from "./types";
import { INITIAL_TEAM, INITIAL_LOGS } from "./mockData";

// Local Storage Keys
const TEAM_STORAGE_KEY = "team_utilization_members";
const LOGS_STORAGE_KEY = "team_utilization_logs";

export function getStoredTeam(): TeamMember[] {
  try {
    const data = localStorage.getItem(TEAM_STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Error reading team from local storage", e);
  }
  // Fallback and seed
  localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(INITIAL_TEAM));
  return INITIAL_TEAM;
}

export function saveStoredTeam(team: TeamMember[]): void {
  localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(team));
}

export function getStoredLogs(): EffortLog[] {
  try {
    const data = localStorage.getItem(LOGS_STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Error reading logs from local storage", e);
  }
  // Fallback and seed
  localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(INITIAL_LOGS));
  return INITIAL_LOGS;
}

export function saveStoredLogs(logs: EffortLog[]): void {
  localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
}

// Get the Monday date for a given Date object (returns formatted YYYY-MM-DD string)
export function getMonday(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().split("T")[0];
}

// Generate an array of 5 dates (Mon-Fri) starting from a given Monday
export function getWorkWeekDates(mondayStr: string): string[] {
  const dates: string[] = [];
  const monday = new Date(mondayStr);
  
  for (let i = 0; i < 5; i++) {
    const nextDate = new Date(monday);
    nextDate.setDate(monday.getDate() + i);
    dates.push(nextDate.toISOString().split("T")[0]);
  }
  return dates;
}

export function formatDayName(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

export function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Get a list of all unique work weeks (Mondays) present in the logs
export function getWeeksInLogs(logs: EffortLog[]): string[] {
  const mondays = new Set<string>();
  
  logs.forEach(log => {
    try {
      const mon = getMonday(log.date);
      mondays.add(mon);
    } catch (e) {
      // ignore invalid dates
    }
  });

  // Sort them in descending order (newest first)
  return Array.from(mondays).sort((a, b) => b.localeCompare(a));
}

// Compute the complete weekly utilization report for a specific week (Monday string)
export function getWeeklyReport(
  logs: EffortLog[],
  team: TeamMember[],
  mondayStr: string
): WeeklyReportRow[] {
  const weekDates = getWorkWeekDates(mondayStr);

  return team.map(member => {
    const dailyHours: { [key: string]: { ticketing: number; nonTicketing: number; total: number } } = {};
    
    // Initialize days
    weekDates.forEach(date => {
      dailyHours[date] = { ticketing: 0, nonTicketing: 0, total: 0 };
    });

    // Populate days from logs
    const memberWeekLogs = logs.filter(
      log => log.memberId === member.id && weekDates.includes(log.date)
    );

    let totalTicketing = 0;
    let totalNonTicketing = 0;
    let overtimeHours = 0;
    let hasOvertime = false;

    memberWeekLogs.forEach(log => {
      const total = log.ticketingHours + log.nonTicketingHours;
      dailyHours[log.date] = {
        ticketing: log.ticketingHours,
        nonTicketing: log.nonTicketingHours,
        total: total
      };

      totalTicketing += log.ticketingHours;
      totalNonTicketing += log.nonTicketingHours;

      if (total > 8) {
        overtimeHours += (total - 8);
        hasOvertime = true;
      }
    });

    const totalHours = totalTicketing + totalNonTicketing;
    // 5-day week capacity is 40 hours (8 hours * 5 days)
    const utilizationPercentage = Math.round((totalHours / 40) * 100);
    const efficiencyPercentage = totalHours > 0 
      ? Math.round((totalTicketing / totalHours) * 100) 
      : 0;

    return {
      memberId: member.id,
      memberName: member.name,
      role: member.role,
      dailyHours,
      totalTicketing,
      totalNonTicketing,
      totalHours,
      utilizationPercentage,
      overtimeHours: parseFloat(overtimeHours.toFixed(2)),
      hasOvertime,
      efficiencyPercentage
    };
  });
}

// Convert a weekly report list to CSV format for exporting
export function convertReportToCSV(report: WeeklyReportRow[], weekDates: string[]): string {
  const dayHeaders = weekDates.map(d => `${formatDayName(d)} (${formatDateLabel(d)})`);
  
  const headers = [
    "Team Member",
    "Role",
    ...dayHeaders.flatMap(h => [`${h} Ticketing`, `${h} Non-Ticketing`, `${h} Total`]),
    "Total Ticketing Hours",
    "Total Non-Ticketing Hours",
    "Total Logged Hours",
    "Utilization % (40h Base)",
    "Overtime Hours (>8h/day)",
    "Efficiency Trend % (Ticketing / Total)"
  ];

  const rows = report.map(row => {
    const dailyData = weekDates.flatMap(date => {
      const day = row.dailyHours[date] || { ticketing: 0, nonTicketing: 0, total: 0 };
      return [day.ticketing, day.nonTicketing, day.total];
    });

    return [
      `"${row.memberName}"`,
      `"${row.role}"`,
      ...dailyData,
      row.totalTicketing,
      row.totalNonTicketing,
      row.totalHours,
      `${row.utilizationPercentage}%`,
      row.overtimeHours,
      `${row.efficiencyPercentage}%`
    ];
  });

  return [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
}
