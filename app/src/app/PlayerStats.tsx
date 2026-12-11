import { totalXp, type Profile } from './profile'

type Props = {
  profile: Profile
  onBack: () => void
}

export function PlayerStats({ profile, onBack }: Props) {
  const stats = [
    {
      label: 'Erfahrung',
      value: `${totalXp(profile)} XP`,
      icon: 'M12 2.5 15 8.6l6.7 1-4.9 4.7 1.2 6.7-6-3.1-6 3.1 1.2-6.7-4.9-4.7 6.7-1L12 2.5Z',
      iconClass: 'fill-amber-200 stroke-amber-700',
    },
    {
      label: 'Kristalle',
      value: profile.crystals,
      icon: 'm12 2 7.5 6v8L12 22l-7.5-6V8L12 2Zm0 0v20M4.5 8l7.5 4 7.5-4',
      iconClass: 'fill-sky-200 stroke-accent',
    },
  ]

  return (
    <div className="grid gap-4">
      <button type="button" className="text-button flex items-center gap-2 justify-self-start" onClick={onBack}>
        <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5m7-7-7 7 7 7" />
        </svg>
        Zur Karte
      </button>
      <section className="panel grid gap-5" aria-labelledby="stats-heading">
        <h1 id="stats-heading" className="text-3xl sm:text-4xl">Statistik</h1>
        <dl className="grid grid-cols-2 gap-3 sm:gap-4">
          {stats.map(({ label, value, icon, iconClass }) => (
            <div key={label} className="grid justify-items-center gap-2 rounded-2xl bg-snow px-2 py-5 text-center sm:px-4 sm:py-7">
              <dt className="grid justify-items-center gap-2 text-sm font-bold text-muted sm:text-base">
                <svg className={`size-8 ${iconClass}`} viewBox="0 0 24 24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={icon} />
                </svg>
                {label}
              </dt>
              <dd className="max-w-full wrap-anywhere text-2xl font-extrabold tabular-nums sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
