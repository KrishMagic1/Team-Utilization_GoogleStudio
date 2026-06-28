export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatarColor: string;
}

export interface EffortLog {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  ticketingHours: number;
  nonTicketingHours: number;
  notes?: string;
}

export interface WeeklyReportRow {
  memberId: string;
  memberName: string;
  role: string;
  dailyHours: {
    [key: string]: { // key is date (YYYY-MM-DD) or day of week (e.g. "Monday")
      ticketing: number;
      nonTicketing: number;
      total: number;
    };
  };
  totalTicketing: number;
  totalNonTicketing: number;
  totalHours: number;
  utilizationPercentage: number;
  overtimeHours: number;
  hasOvertime: boolean;
  efficiencyPercentage: number; // ticketing / total
}
