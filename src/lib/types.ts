export const APPLICATION_STATUSES = [
  "bookmarked",
  "applied",
  "screen",
  "technical",
  "onsite",
  "offer",
  "accepted",
  "rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  bookmarked: "Bookmarked",
  applied: "Applied",
  screen: "Screen",
  technical: "Technical",
  onsite: "Onsite",
  offer: "Offer",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const STATUS_COLORS: Record<ApplicationStatus, string> = {
  bookmarked: "bg-gray-100 text-gray-800",
  applied: "bg-blue-100 text-blue-800",
  screen: "bg-yellow-100 text-yellow-800",
  technical: "bg-purple-100 text-purple-800",
  onsite: "bg-orange-100 text-orange-800",
  offer: "bg-green-100 text-green-800",
  accepted: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

export const KANBAN_STATUSES: ApplicationStatus[] = [
  "bookmarked",
  "applied",
  "screen",
  "technical",
  "onsite",
  "offer",
];

export const EVENT_TYPES = [
  "status_change",
  "interview_scheduled",
  "note",
  "follow_up",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export const QUEUE_STATUSES = [
  "pending",
  "processing",
  "completed",
  "failed",
] as const;

export type QueueStatus = (typeof QUEUE_STATUSES)[number];

export const QUEUE_STATUS_LABELS: Record<QueueStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

export const QUEUE_STATUS_COLORS: Record<QueueStatus, string> = {
  pending: "bg-gray-100 text-gray-800",
  processing: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};
