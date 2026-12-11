import { Preferences } from '@capacitor/preferences'

const profileVersion = 2
const profileKey = `sumsy.profile.v${profileVersion}`

export type LessonCompletion = {
  date: string
  xp: number
}

export type Profile = {
  version: typeof profileVersion
  name: string | null
  crystals: number
  completed: Partial<Record<number, LessonCompletion>>
  progress: { day: number; questionIndex: number } | null
}

export const newProfile: Profile = { version: profileVersion, name: null, crystals: 0, completed: {}, progress: null }

export async function loadProfile(): Promise<Profile> {
  const url = new URL(window.location.href)
  const reset = url.searchParams.get('reset')
  const resetProfile = import.meta.env.DEV && reset === 'profile'
  if (resetProfile) await Preferences.remove({ key: profileKey })

  const { value } = await Preferences.get({ key: profileKey })
  let profile: Profile = value ? JSON.parse(value) : newProfile
  if (profile?.version !== profileVersion) throw new Error('Unsupported profile version')

  if (reset === '1' && profile.name !== null) {
    profile = { ...profile, name: null }
    await saveProfile(profile)
  }

  if (reset === '1' || resetProfile) {
    url.searchParams.delete('reset')
    window.history.replaceState(window.history.state, '', url)
  }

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
