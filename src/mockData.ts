import { TeamMember, EffortLog } from "./types";

export const INITIAL_TEAM: TeamMember[] = [
  { id: "1", name: "Alice Carter", role: "Senior Engineer", avatarColor: "bg-indigo-500" },
  { id: "2", name: "Bob Miller", role: "Support Specialist", avatarColor: "bg-emerald-500" },
  { id: "3", name: "Clara Zhang", role: "DevOps Engineer", avatarColor: "bg-amber-500" },
  { id: "4", name: "David Kim", role: "QA Analyst", avatarColor: "bg-sky-500" },
  { id: "5", name: "Elena Rostova", role: "Support Lead", avatarColor: "bg-rose-500" },
];

export const INITIAL_LOGS: EffortLog[] = [
  // --- WEEK 1: June 15 to June 19, 2026 ---
  // Alice Carter
  { id: "a1", memberId: "1", date: "2026-06-15", ticketingHours: 6.0, nonTicketingHours: 1.5 },
  { id: "a2", memberId: "1", date: "2026-06-16", ticketingHours: 5.5, nonTicketingHours: 2.0 },
  { id: "a3", memberId: "1", date: "2026-06-17", ticketingHours: 7.0, nonTicketingHours: 1.0 },
  { id: "a4", memberId: "1", date: "2026-06-18", ticketingHours: 6.5, nonTicketingHours: 1.5 },
  { id: "a5", memberId: "1", date: "2026-06-19", ticketingHours: 5.0, nonTicketingHours: 3.0 }, // Overtime! 8.0 hrs is capacity, 5+3=8

  // Bob Miller
  { id: "b1", memberId: "2", date: "2026-06-15", ticketingHours: 7.0, nonTicketingHours: 1.0 },
  { id: "b2", memberId: "2", date: "2026-06-16", ticketingHours: 6.5, nonTicketingHours: 1.0 },
  { id: "b3", memberId: "2", date: "2026-06-17", ticketingHours: 7.5, nonTicketingHours: 0.5 },
  { id: "b4", memberId: "2", date: "2026-06-18", ticketingHours: 6.0, nonTicketingHours: 2.0 },
  { id: "b5", memberId: "2", date: "2026-06-19", ticketingHours: 6.0, nonTicketingHours: 1.0 },

  // Clara Zhang
  { id: "c1", memberId: "3", date: "2026-06-15", ticketingHours: 5.0, nonTicketingHours: 2.0 },
  { id: "c2", memberId: "3", date: "2026-06-16", ticketingHours: 6.0, nonTicketingHours: 2.5 }, // 8.5h - Overtime!
  { id: "c3", memberId: "3", date: "2026-06-17", ticketingHours: 5.5, nonTicketingHours: 2.0 },
  { id: "c4", memberId: "3", date: "2026-06-18", ticketingHours: 4.5, nonTicketingHours: 3.0 },
  { id: "c5", memberId: "3", date: "2026-06-19", ticketingHours: 5.0, nonTicketingHours: 2.0 },

  // David Kim
  { id: "d1", memberId: "4", date: "2026-06-15", ticketingHours: 5.0, nonTicketingHours: 2.5 },
  { id: "d2", memberId: "4", date: "2026-06-16", ticketingHours: 4.5, nonTicketingHours: 3.0 },
  { id: "d3", memberId: "4", date: "2026-06-17", ticketingHours: 5.5, nonTicketingHours: 2.0 },
  { id: "d4", memberId: "4", date: "2026-06-18", ticketingHours: 5.0, nonTicketingHours: 2.5 },
  { id: "d5", memberId: "4", date: "2026-06-19", ticketingHours: 4.5, nonTicketingHours: 3.0 },

  // Elena Rostova
  { id: "e1", memberId: "5", date: "2026-06-15", ticketingHours: 3.0, nonTicketingHours: 5.0 },
  { id: "e2", memberId: "5", date: "2026-06-16", ticketingHours: 2.5, nonTicketingHours: 5.5 },
  { id: "e3", memberId: "5", date: "2026-06-17", ticketingHours: 3.5, nonTicketingHours: 4.0 },
  { id: "e4", memberId: "5", date: "2026-06-18", ticketingHours: 2.0, nonTicketingHours: 5.5 },
  { id: "e5", memberId: "5", date: "2026-06-19", ticketingHours: 3.0, nonTicketingHours: 4.5 },


  // --- WEEK 2 (Current Week): June 22 to June 26, 2026 ---
  // Alice Carter
  { id: "a6", memberId: "1", date: "2026-06-22", ticketingHours: 6.5, nonTicketingHours: 1.0 },
  { id: "a7", memberId: "1", date: "2026-06-23", ticketingHours: 6.0, nonTicketingHours: 1.5 },
  { id: "a8", memberId: "1", date: "2026-06-24", ticketingHours: 7.5, nonTicketingHours: 2.5 }, // 10h - Overtime!
  { id: "a9", memberId: "1", date: "2026-06-25", ticketingHours: 5.5, nonTicketingHours: 2.0 },
  { id: "a10", memberId: "1", date: "2026-06-26", ticketingHours: 6.0, nonTicketingHours: 1.5 },

  // Bob Miller
  { id: "b6", memberId: "2", date: "2026-06-22", ticketingHours: 7.0, nonTicketingHours: 1.0 },
  { id: "b7", memberId: "2", date: "2026-06-23", ticketingHours: 7.0, nonTicketingHours: 1.0 },
  { id: "b8", memberId: "2", date: "2026-06-24", ticketingHours: 6.5, nonTicketingHours: 1.5 },
  { id: "b9", memberId: "2", date: "2026-06-25", ticketingHours: 7.5, nonTicketingHours: 1.5 }, // 9h - Overtime!
  { id: "b10", memberId: "2", date: "2026-06-26", ticketingHours: 6.0, nonTicketingHours: 1.5 },

  // Clara Zhang
  { id: "c6", memberId: "3", date: "2026-06-22", ticketingHours: 5.5, nonTicketingHours: 2.0 },
  { id: "c7", memberId: "3", date: "2026-06-23", ticketingHours: 8.5, nonTicketingHours: 2.0 }, // 10.5h - Overtime!
  { id: "c8", memberId: "3", date: "2026-06-24", ticketingHours: 6.0, nonTicketingHours: 1.5 },
  { id: "c9", memberId: "3", date: "2026-06-25", ticketingHours: 5.0, nonTicketingHours: 2.0 },
  { id: "c10", memberId: "3", date: "2026-06-26", ticketingHours: 5.5, nonTicketingHours: 1.5 },

  // David Kim
  { id: "d6", memberId: "4", date: "2026-06-22", ticketingHours: 5.0, nonTicketingHours: 3.0 },
  { id: "d7", memberId: "4", date: "2026-06-23", ticketingHours: 5.5, nonTicketingHours: 2.0 },
  { id: "d8", memberId: "4", date: "2026-06-24", ticketingHours: 6.0, nonTicketingHours: 2.0 },
  { id: "d9", memberId: "4", date: "2026-06-25", ticketingHours: 4.5, nonTicketingHours: 3.0 },
  { id: "d10", memberId: "4", date: "2026-06-26", ticketingHours: 5.0, nonTicketingHours: 2.5 },

  // Elena Rostova
  { id: "e6", memberId: "5", date: "2026-06-22", ticketingHours: 3.5, nonTicketingHours: 4.5 },
  { id: "e7", memberId: "5", date: "2026-06-23", ticketingHours: 3.0, nonTicketingHours: 5.0 },
  { id: "e8", memberId: "5", date: "2026-06-24", ticketingHours: 4.0, nonTicketingHours: 4.0 },
  { id: "e9", memberId: "5", date: "2026-06-25", ticketingHours: 2.5, nonTicketingHours: 5.0 },
  { id: "e10", memberId: "5", date: "2026-06-26", ticketingHours: 3.5, nonTicketingHours: 4.0 },
];
