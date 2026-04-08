import { defineComponent, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BottomNavigation, BottomNavigationItem } from '@varlet/ui'
import ILucideHome from '~icons/lucide/home'
import ILucideMap from '~icons/lucide/map'
import ILucideBrain from '~icons/lucide/brain-circuit'
import ILucideUser from '~icons/lucide/user'

export default defineComponent({
  name: 'BottomNav',
  setup() {
    const route = useRoute()
    const router = useRouter()
    
    const active = ref(route.path)

    watch(() => route.path, (newPath) => {
      active.value = newPath
    })

    const handleChange = (path: string | number) => {
      router.push(String(path))
    }

    return () => (
      <BottomNavigation
        active={active.value}
        onChange={handleChange}
        fixed
        safe-area
        z-index={100}
        class="border-t border-gray-100 shadow-sm"
      >
        <BottomNavigationItem
          name="/"
          label="首页"
          v-slots={{ icon: () => <ILucideHome class="w-6 h-6" /> }}
        />
        <BottomNavigationItem
          name="/gis"
          label="GIS"
          v-slots={{ icon: () => <ILucideMap class="w-6 h-6" /> }}
        />
        <BottomNavigationItem
          name="/ai"
          label="AI"
          v-slots={{ icon: () => <ILucideBrain class="w-6 h-6" /> }}
        />
        <BottomNavigationItem
          name="/profile"
          label="我的"
          v-slots={{ icon: () => <ILucideUser class="w-6 h-6" /> }}
        />
      </BottomNavigation>
    )
  }
})
