import { startButtonClass, startButtonProps } from './StartButton'
import styles from './MobileCta.module.css'

/**
 * "Start a Project" floating at the bottom of the screen, phones only. Hidden on
 * the contact page (where the form already is) and while the privacy notice is up.
 */
export function MobileCta({
  page,
  suppressed,
  onStart,
}: {
  page: string
  suppressed?: boolean
  onStart: () => void
}) {
  if (page === 'contact' || page === 'notFound') return null

  return (
    <div className={`${styles.bar} ${suppressed ? styles.hidden : ''}`} aria-hidden={suppressed} data-floating-cta>
      <button {...startButtonProps} type="button" className={`${styles.button} ${startButtonClass}`} onClick={onStart}>
        Start a Project
      </button>
    </div>
  )
}
