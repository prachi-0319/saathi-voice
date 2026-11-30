// src/types/index.ts

export interface User {
  id: string;
  email?: string;
  phone?: string;
  created_at: string;
}

export interface Family {
  id: string;
  name: string;
  creator_user_id: string;
  created_at: string;
}

export interface Profile {
  id: string;
  name: string;
  role: 'parent' | 'grandparent' | 'child' | 'other';
  language: string;
  photo_url?: string;
  family_id?: string;
  user_id?: string;
  is_admin: boolean;
  checkin_time?: string;
  created_at: string;
}

export interface CheckIn {
  id: string;
  profile_id: string;
  time: string;
  medicine_answer: 'yes' | 'no' | 'unclear';
  mood_answer: 'fine' | 'not_well' | 'unclear';
  raw_text?: string;
  created_at: string;
  profile_name?: string;
}

export interface Alert {
  id: string;
  family_id: string;
  profile_id: string;
  tier: 1 | 2 | 3;
  title: string;
  description: string;
  preview_type?: 'whatsapp_sms' | 'phone_call' | null;
  preview_content?: string;
  created_at: string;
  profile_name?: string;
}

export interface Invite {
  code: string;
  family_id: string;
  created_by: string;
  expires_at: string;
  used_at?: string;
  used_by_profile_id?: string;
}

export interface Reminder {
  id: string;
  profile_id: string;
  medicine_name: string;
  dose_time: string;
  days: string;
  active: boolean;
  created_at: string;
}

export interface ReminderLog {
  id: string;
  reminder_id: string;
  scheduled_at: string;
  taken_at?: string;
  skipped: boolean;
}

export interface Message {
  id: string;
  from_profile_id: string;
  to_family_id: string;
  content: string;
  type: 'text' | 'voice';
  created_at: string;
  // joined
  from_name?: string;
  from_photo?: string;
}

export interface EmergencyAlert {
  id: string;
  profile_id: string;
  family_id: string;
  created_at: string;
  profile_name?: string;
}
