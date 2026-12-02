import styles from './StartButton.module.css'

// The shared look of every "Start a Project" button: add `startButtonClass` to the
// link or button and spread `startButtonProps`. Each button keeps its own size.

export const startButtonClass = styles.glow
export const startButtonProps = { 'data-cursor': 'light' }
