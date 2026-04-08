export type Priority = 'high' | 'medium' | 'low'

export interface Contact {
  id: string
  name: string
  company: string | null
  role: string | null
  where_met: string | null
  notes: string | null
  priority: Priority
  created_at: string
  updated_at: string
}

export interface ContactFormData {
  name: string
  company: string
  role: string
  where_met: string
  notes: string
  priority: Priority
}

export type SortField = 'name' | 'company' | 'role' | 'priority' | 'created_at'
export type SortDirection = 'asc' | 'desc'
