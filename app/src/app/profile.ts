import { Preferences } from '@capacitor/preferences'

export type LessonCompletion = {
  date: string
  xp: number
}

export type Profile = {
  version: 1
  name: string | null
  completed: Partial<Record<number, LessonCompletion>>
  progress: { day: number; questionIndex: number } | null
}

const profileKey = 'sumsy.profile'

export const newProfile: Profile = { version: 1, name: null, completed: {}, progress: null }

export async function loadProfile(): Promise<Profile> {
  if (import.meta.env.DEV) {
    const url = new URL(window.location.href)
    if (url.searchParams.get('reset') === '1') {
      await Preferences.remove({ key: profileKey })
      url.searchParams.delete('reset')
      window.history.replaceState(window.history.state, '', url)
    }
  }

  const { value } = await Preferences.get({ key: profileKey })
  if (!value) return newProfile

  const profile: Profile = JSON.parse(value)
  if (profile?.version !== 1) throw new Error('Unsupported profile version')
  return profile
}

export function saveProfile(profile: Profile) {
  return Preferences.set({ key: profileKey, value: JSON.stringify(profile) })
}

export function totalXp(profile: Profile) {
  return Object.values(profile.completed).reduce((total, completion) => total + (completion?.xp ?? 0), 0)
}

export function localDate(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function canOpenLesson(day: number, profile: Profile, today: string) {
  if (day === 1 || profile.completed[day]) return true

  const previous = profile.completed[day - 1]
  return previous !== undefined && previous.date < today
}
