export type Weekday =
  | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY'
  | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface ScheduleSlot {
  id: number
  weekday: Weekday
  startTime: string
  endTime: string
  slotDuration: number
}
