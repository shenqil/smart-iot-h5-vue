import { defineComponent, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AppBar, Button } from '@varlet/ui'
import ILucideChevronLeft from '~icons/lucide/chevron-left'
import ILucideArrowLeftRight from '~icons/lucide/arrow-left-right'
import { usePageTitle } from '@/hooks/usePageTitle'
import { showDeviceSelector } from '@/components/DeviceSelector'

export default defineComponent({
  name: 'CommonAppBar',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const { pageTitle } = usePageTitle()

    const title = computed(() => {
      // 优先级：页面动态设置的标题 > 路由配置的静态标题
      return pageTitle.value || (route.meta.title as string) || ''
    })

    const showBack = computed(() => {
      return route.meta.showTabBar !== true
    })

    const showSwitch = computed(() => {
      const types = route.meta.menuTypes as string[] | undefined
      return !!(types && types.length > 0)
    })

    return () => (
      <AppBar
        title={title.value}
        fixed
        safe-area
        z-index={100}
        class="shadow-sm"
        v-slots={{
          left: showBack.value
            ? () => (
                <Button round text onClick={() => router.back()}>
                  <ILucideChevronLeft class="w-6 h-6 text-white" />
                </Button>
              )
            : undefined,
          right: showSwitch.value
            ? () => (
                <Button
                  round
                  text
                  onClick={() => showDeviceSelector(route.meta.menuTypes as string[])}
                >
                  <ILucideArrowLeftRight class="w-6 h-6 text-white" />
                </Button>
              )
            : undefined,
        }}
      />
    )
  },
})
