export type StudentStatus = 'active' | 'paused';

export interface StudentTerm {
  term_number: number;
  start_date: string;
  end_date: string | null;
  status: StudentStatus;
  reason?: string;
}

export interface DefaultSchedule {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  duration?: number;
  subject?: string;
}

export interface Student {
  id: string;
  name: string;
  created_at?: string;
  status: StudentStatus;
  first_enrolled_date: string;
  start_date?: string;
  current_term_number: number;
  terms: StudentTerm[];
  status_reason?: string;
  default_schedules?: DefaultSchedule[];
  payment_type?: string;
  study_method?: string | null;
  address?: string | null;
  mobile_phone?: string | null;
  mobilePhone?: string;
  parent_mobile_phone?: string | null;
  parentMobilePhone?: string;
  phone_number?: string | null;
  phoneNumber?: string;
  school_grade?: string | null;
  resident_number?: string | null;
  email?: string | null;
  parent_name?: string | null;
  notes?: string | null;
  memo?: string;
  [key: string]: unknown;
}

export interface ClassRecord {
  id: string;
  student_id: string;
  class_date: string;
  class_time?: string | null;
  course?: string | null;
  content?: string | null;
  evaluation?: string;
  homework?: string;
  memo?: string;
  created_at?: string;
  book_issue_date?: string;
  studentName?: string;
  [key: string]: unknown;
}

export type ClassRecordWithStudent = ClassRecord & {
  studentName: string;
  studyMethod: string | null;
};

export interface ScheduleItem {
  id: string;
  studentId?: string | null;
  studentName: string;
  paymentType?: string;
  subject?: string;
  address?: string;
  phoneInfo?: string;
  dayOfWeek: number;
  date: string;
  startTime?: string;
  duration?: number;
  statusTag?: string;
  statusNote?: string;
  isDefault?: boolean;
  isRecurring?: boolean;
  [key: string]: unknown;
}

export interface CallItem {
  id: string;
  studentId?: string;
  studentName?: string;
  name?: string;
  content?: string;
  phone?: string;
  note?: string;
  completed?: boolean;
  date?: string;
  [key: string]: unknown;
}

export interface WeeklyPlan {
  weekKey: string;
  startDate: string;
  endDate: string;
  mainNotes: string;
  prevAbsentNotes: string;
  specialNotes: string;
  scheduleItems: ScheduleItem[];
  callItems: CallItem[];
  updatedAt?: string;
}

export type WeeklyPlanMap = Record<string, WeeklyPlan>;

export type DailyScheduleStatus = 'completed' | 'planned' | 'completed_extra';

export interface DailyScheduleEntry {
  id: string;
  planItem: ScheduleItem | null;
  record: ClassRecordWithStudent | null;
  studentId?: string | null;
  studentName: string;
  classTime?: string | null;
  course?: string | null;
  status: DailyScheduleStatus;
  statusNote?: string;
  paymentType?: string;
  address?: string;
  phoneInfo?: string;
  isRecurring: boolean;
}

export interface BackupPayload {
  students: Student[];
  records: ClassRecord[];
  weeklyPlans: WeeklyPlanMap;
  timestamp: string;
  schemaVersion?: number;
  checksum?: string;
}
