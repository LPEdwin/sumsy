export function Clock({ hour, minute }: { hour: number; minute: number }) {
  return (
    <figure className="mx-auto my-6" aria-label="Analoge Uhr">
      <div className="clock-face" aria-hidden="true">
        <span className="absolute inset-x-0 top-1 text-center">12</span>
        <span className="absolute top-1/2 right-2 -translate-y-1/2">3</span>
        <span className="absolute inset-x-0 bottom-1 text-center">6</span>
        <span className="absolute top-1/2 left-2 -translate-y-1/2">9</span>
        <span className="clock-hand h-[28%] w-1.5 bg-ink" style={{ rotate: `${hour * 30 + minute / 2}deg` }} />
        <span className="clock-hand h-[36%] w-1 bg-accent" style={{ rotate: `${minute * 6}deg` }} />
        <span className="absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full bg-ink" />
      </div>
      <figcaption className="sr-only">
        Der kurze Zeiger steht {minute ? `zwischen ${hour} und ${hour % 12 + 1}` : `auf der ${hour}`}.
        Der lange Zeiger steht auf der {minute / 5 || 12}.
      </figcaption>
    </figure>
  )
}
