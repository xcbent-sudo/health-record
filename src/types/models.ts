export type Gender = 'female' | 'male' | 'unspecified'

export type Relation = 'self' | 'parent' | 'child' | 'spouse' | 'other'

export type EncounterType = 'visit' | 'inpatient'

export type AttachmentKind = 'photo' | 'file'

export type ReminderStatus = 'pending' | 'done'

export interface MemberProfile {
  id: string
  name: string
  gender: Gender
  birthDate: string
  relation: Relation
  bloodType: string
  allergies: string
  pastHistory: string
  familyHistory: string
  medications: string
  consent: boolean
  createdAt: string
  updatedAt: string
}

export interface AttachmentPlaceholder {
  id: string
  name: string
  kind: AttachmentKind
  note: string
  /** 本机保存路径。没有该字段时只是名称占位，不会上传。 */
  localPath?: string
}

export interface Encounter {
  id: string
  memberId: string
  type: EncounterType
  hospital: string
  department: string
  diseaseName: string
  doctorNote: string
  medicines: string
  startDate: string
  endDate: string
  surgeryName: string
  dischargeNote: string
  notes: string
  attachments: AttachmentPlaceholder[]
  createdAt: string
  updatedAt: string
}

export interface Observation {
  id: string
  memberId: string
  indicatorCode: string
  indicatorName: string
  value: number
  unit: string
  refLow?: number
  refHigh?: number
  observedAt: string
  institution: string
  createdAt: string
}

export interface Reminder {
  id: string
  memberId: string
  title: string
  dueDate: string
  items: string
  status: ReminderStatus
  note: string
  createdAt: string
  updatedAt: string
}

export interface SubscribePlaceholder {
  grantedCount: number
  lastRequestedAt: string
}

export interface HealthStore {
  version: 1
  members: MemberProfile[]
  encounters: Encounter[]
  observations: Observation[]
  reminders: Reminder[]
  subscribePlaceholder: SubscribePlaceholder
}
