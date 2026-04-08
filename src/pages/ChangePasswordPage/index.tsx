import { defineComponent, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import md5 from 'md5'
import { Snackbar } from '@varlet/ui'
import { updateCurrentUserPasswordApi } from '@/api/auth/currentUser'

const PASSWORD_RULES = [
  { test: (v: string) => /[a-z]/.test(v), label: '小写字母' },
  { test: (v: string) => /[A-Z]/.test(v), label: '大写字母' },
  { test: (v: string) => /[0-9]/.test(v), label: '数字' },
] as const

function validatePasswordStrength(pwd: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(pwd))
}

export default defineComponent({
  name: 'ChangePasswordPage',
  setup() {
    const router = useRouter()
    const formRef = ref<InstanceType<typeof VarForm> | null>(null)

    const oldPassword = ref('')
    const newPassword = ref('')
    const confirmPassword = ref('')
    const submitting = ref(false)

    const strengthHits = computed(() =>
      PASSWORD_RULES.map((r) => ({ label: r.label, pass: r.test(newPassword.value) })),
    )

    const oldPasswordRules = [(v: string) => !!v.trim() || '请输入当前密码']

    const newPasswordRules = [
      (v: string) => !!v.trim() || '请输入新密码',
      (v: string) => validatePasswordStrength(v) || '密码需同时包含大写字母、小写字母和数字',
    ]

    const confirmPasswordRules = [
      (v: string) => !!v.trim() || '请再次输入新密码',
      (v: string) => v === newPassword.value || '两次输入的新密码不一致',
    ]

    const handleSubmit = async () => {
      const valid = await formRef.value?.validate()
      if (!valid || submitting.value) return

      submitting.value = true
      try {
        await updateCurrentUserPasswordApi({
          oldPassword: md5(oldPassword.value.trim()),
          newPassword: md5(newPassword.value.trim()),
        })
        Snackbar.success('密码修改成功')
        router.back()
      } catch {
        // http 层已有全局 toast
      } finally {
        submitting.value = false
      }
    }

    return () => (
      <div class="min-h-full bg-slate-50 p-4">
        <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/60">
          <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
            <span class="w-1 h-3.5 bg-blue-600 rounded-full" />
            修改登录密码
          </h3>

          <VarForm ref={formRef}>
            <VarSpace direction="column" size="16px">
              <VarInput
                v-model={oldPassword.value}
                type="password"
                placeholder="当前密码"
                variant="outlined"
                clearable
                rules={oldPasswordRules}
              />

              <VarInput
                v-model={newPassword.value}
                type="password"
                placeholder="新密码"
                variant="outlined"
                clearable
                rules={newPasswordRules}
              />

              <VarInput
                v-model={confirmPassword.value}
                type="password"
                placeholder="确认新密码"
                variant="outlined"
                clearable
                rules={confirmPasswordRules}
              />

              {/* 密码强度指示器 */}
              {newPassword.value && (
                <div class="flex items-center gap-3 px-1">
                  {strengthHits.value.map((item) => (
                    <div key={item.label} class="flex items-center gap-1">
                      <div class={['w-1.5 h-1.5 rounded-full transition-colors', item.pass ? 'bg-emerald-500' : 'bg-slate-200']} />
                      <span class={['text-[10px] font-bold transition-colors', item.pass ? 'text-emerald-600' : 'text-slate-300']}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </VarSpace>
          </VarForm>
        </div>

        <VarButton
          type="primary"
          block
          loading={submitting.value}
          class="mt-6"
          onClick={handleSubmit}
        >
          确认修改
        </VarButton>
      </div>
    )
  },
})
