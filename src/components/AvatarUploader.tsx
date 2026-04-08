import { defineComponent, ref } from 'vue'
import { Snackbar } from '@varlet/ui'
import type { VarFile } from '@varlet/ui'
import { uploadFileApi } from '@/api/auth/currentUser'
import ILucideCamera from '~icons/lucide/camera'
import ILucideUser from '~icons/lucide/user'

export default defineComponent({
  name: 'AvatarUploader',
  props: {
    modelValue: { type: String, default: '' },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const uploading = ref(false)
    const files = ref<VarFile[]>([])

    const handleAfterRead = async (varFile: VarFile) => {
      if (!varFile.file) return

      varFile.state = 'loading'
      uploading.value = true

      try {
        const [url] = await uploadFileApi(varFile.file, 'avatar/', {
          onProgress: (p) => {
            varFile.progress = Math.round(p * 100)
          },
        })
        emit('update:modelValue', url)
        Snackbar.success('头像上传成功')
      } catch {
        Snackbar.error('头像上传失败')
      } finally {
        files.value = []
        uploading.value = false
      }
    }

    const renderAvatar = () => (
      <div class="relative w-24 h-24">
        {/* 头像容器 */}
        <div class="w-24 h-24 rounded-full overflow-hidden border-[3px] border-white shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
          {props.modelValue ? (
            <img src={props.modelValue} class="w-full h-full object-cover" />
          ) : (
            <div class="w-full h-full bg-linear-to-br from-slate-100 to-slate-200 flex items-center justify-center">
              <ILucideUser class="w-10 h-10 text-slate-300" />
            </div>
          )}
        </div>

        {/* 相机角标（编辑图标） */}
        <div class="absolute -right-0.5 -bottom-0.5 w-8 h-8 rounded-full bg-blue-500 border-[3px] border-white shadow-sm flex items-center justify-center">
          <ILucideCamera class="w-3.5 h-3.5 text-white" />
        </div>
      </div>
    )

    return () => (
      <div class="flex flex-col items-center justify-center gap-2.5 w-[104px]">
        <VarUploader
          v-model={files.value}
          accept="image/*"
          maxlength={1}
          maxsize={5 * 1024 * 1024}
          hideList
          onAfterRead={handleAfterRead}
          onOversize={() => Snackbar.warning('图片大小不能超过 5MB')}
          v-slots={{
            default: () => renderAvatar(),
          }}
        />

        {uploading.value && <span class="text-[11px] text-blue-500 font-bold">上传中...</span>}
      </div>
    )
  },
})
