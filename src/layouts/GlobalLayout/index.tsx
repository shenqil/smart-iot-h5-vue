import { defineComponent, KeepAlive } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useDeviceContext } from '@/hooks/useDeviceContext'
import CommonAppBar from '@/components/CommonAppBar'
import BottomNav from '@/components/BottomNav'
import { useDeviceInit } from '@/hooks/useDeviceInit'

export default defineComponent({
  name: 'GlobalLayout',
  setup() {
    const route = useRoute()

    /**
     * 初始化全局设备上下文管理
     * 提升至 Layout 层，确保所有子页面共享一套上下文逻辑，且随路由自动切换
     */
    useDeviceInit()
    useDeviceContext()

    const keepAliveTabs = ['HomePage', 'GisPage', 'AiPage', 'ProfilePage']

    return () => {
      const showAppBar = route.meta.showAppBar !== false
      const showTabBar = route.meta.showTabBar === true
      const pt = showAppBar ? 'var(--app-bar-offset)' : 'var(--safe-top)'
      const pb = showTabBar ? 'var(--bottom-nav-offset)' : 'var(--safe-bottom)'

      return (
        <>
          {showAppBar && <CommonAppBar />}

          <main
            id="layout-main"
            class="bg-slate-50 flex-1 flex flex-col"
            style={{
              marginTop: pt,
              marginBottom: pb,
            }}
          >
            <RouterView
              v-slots={{
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                default: ({ Component }: { Component: any }) => (
                  <KeepAlive include={keepAliveTabs}>
                    <Component key={route.fullPath} />
                  </KeepAlive>
                ),
              }}
            />
          </main>

          {showTabBar && <BottomNav />}
        </>
      )
    }
  },
})
