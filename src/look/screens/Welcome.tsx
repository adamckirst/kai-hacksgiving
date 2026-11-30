import type { Access } from '../types'
import { Button, CARD, FOCUS, Notice } from '../ui'
import { Icon } from '../icons'

/**
 * The first screen for everyone: what KAI is, the video once there is one,
 * and one button. `access` is empty while the link is being opened.
 */
export function Welcome({ access, failed }: { access: Access | null; failed?: boolean }) {
  const opening = !access && !failed
  return (
    <div className="relative mx-auto flex min-h-dvh max-w-[560px] flex-col px-5 pt-4 pb-3">
      <span className="absolute top-4 right-5 text-xl font-extrabold tracking-tight text-violet-700">KAI</span>
      <main className="flex flex-1 flex-col justify-center">
        <h1 className="welcome-headline text-[36px]/[1.1] font-extrabold tracking-tight" aria-label="Record. Forget, crossed out. Act.">
          <span className="welcome-record" aria-hidden="true">Record</span>
          <svg className="welcome-arrow" viewBox="0 0 30 35" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 3v27M6 21l9 9 9-9" />
          </svg>
          <span className="welcome-result" aria-hidden="true">
            <span className="welcome-revision">
              <span className="welcome-forget">Forget</span>
              <svg className="welcome-strike text-violet-700" viewBox="0 0 180 32" preserveAspectRatio="none">
                <path fill="currentColor" d="M9 16C34 14 52 16 77 14S129 10 165 7C171 6 176 8 177 12C178 16 175 19 169 20C137 22 109 26 80 26S32 27 10 28C4 28 1 25 2 21C2 18 5 16 9 16Z" />
              </svg>
            </span>
            <span className="welcome-act text-violet-700">{'Act.'.split('').map((letter, index) => <span key={index}>{letter}</span>)}</span>
          </span>
        </h1>
        <p className="mt-7 text-base/6 font-medium text-zinc-600">
          Share a recording. KAI brings the people, ideas and next steps together, so you can keep what matters and act on it.
        </p>

        <ul className="mt-9 space-y-2">
          {(
            [
              ['mic', 'Voice memos, WhatsApp notes and meetings'],
              ['folder', 'Build your personal knowledge base'],
              ['link', 'Connect your assistant to your knowledge'],
            ] as const
          ).map(([icon, text]) => (
            <li key={text} className="flex items-center gap-2 text-base font-medium text-zinc-800">
              <span className="grid size-8 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                <Icon name={icon} />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <div className="mt-10 space-y-4">
          {failed && <Notice tone="error">This link could not be opened. Ask for a new link, or look around the demo.</Notice>}
          {opening ? (
            <Button variant="primary" wide disabled>
              Opening your notebook…
            </Button>
          ) : <>
            <p className="text-center text-base font-medium text-zinc-600">This demo is for iPhone.</p>
            <Button variant="primary" wide href={access?.kind === 'judge' ? '/home' : '/try'}>
              Try it yourself
            </Button>
          </>}
          {!opening && access?.kind !== 'judge' && <>
            <p className="text-center text-base font-medium text-zinc-600">Try 30 minutes of your own recordings and join the waitlist.</p>
            <Button variant="quiet" wide href="/home">Look around</Button>
          </>}
        </div>
        {access?.videoUrl && (
          <details className="mt-4" onToggle={event => {
            if (!event.currentTarget.open) event.currentTarget.querySelector('video')?.pause()
          }}>
            <summary className={`${FOCUS} min-h-11 cursor-pointer rounded-xl py-3 text-center text-base font-medium text-zinc-600`}>See the builder's confession</summary>
            <video controls playsInline preload="none" src={access.videoUrl} aria-label="The builder's confession" className={`${CARD} mx-auto mt-4 aspect-[9/16] max-h-[70dvh] w-full bg-zinc-900 object-contain`} />
          </details>
        )}
      </main>
    </div>
  )
}
