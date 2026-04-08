import styles from './LoginBackground.module.scss'
import { defineComponent } from 'vue'

/**
 * 登录页背景：网格线 + 主色光晕 + 浮动毛玻璃光球 + 四角暗角（CSS Modules）
 */
export default defineComponent({
  name: 'LoginBackground',
  setup() {
    return () => (
      <div class="pointer-events-none absolute inset-0 overflow-hidden" style={{ zIndex: 0 }} aria-hidden="true">
        <div class={styles.grid} />
        <div class={`${styles.glow} ${styles.glow1}`} />
        <div class={`${styles.glow} ${styles.glow2}`} />
        <div class={`${styles.glow} ${styles.glow3}`} />
        <div class={`${styles.orb} ${styles.orb1}`} />
        <div class={`${styles.orb} ${styles.orb2}`} />
        <div class={`${styles.orb} ${styles.orb3}`} />
        <div class={`${styles.orb} ${styles.orb4}`} />
        <div class={styles.vignette} />
      </div>
    )
  },
})
