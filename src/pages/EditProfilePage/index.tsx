import { defineComponent, ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Snackbar } from '@varlet/ui'
import { useAuthStore } from '@/stores/auth'
import { updateCurrentUserProfileApi } from '@/api/auth/currentUser'
import type { UserGender, UserProfileUpdateRequest } from '@/api/auth/currentUser'
import AvatarUploader from '@/components/AvatarUploader'

const GENDER_OPTIONS = [
  { text: '男', value: 'male' },
  { text: '女', value: 'female' },
  { text: '未知', value: 'unknown' },
] as const

export default defineComponent({
  name: 'EditProfilePage',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()
    const formRef = ref<InstanceType<typeof VarForm> | null>(null)

    const user = authStore.userInfo
    const form = reactive({
      nickname: user?.nickname ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      gender: ((user?.gender as UserGender) || 'unknown') as UserGender,
      age: String(user?.age ?? ''),
      birthday: user?.birthday ?? '',
      description: user?.description ?? '',
      avatar: user?.avatar ?? '',
    })

    const submitting = ref(false)
    const showGenderPicker = ref(false)
    const showDatePicker = ref(false)

    const genderLabel = computed(
      () => GENDER_OPTIONS.find((o) => o.value === form.gender)?.text ?? '未知',
    )

    const nicknameRules = [(v: string) => v.trim().length <= 50 || '昵称不超过 50 个字符']
    const emailRules = [
      (v: string) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || '邮箱格式不正确',
    ]
    const ageRules = [
      (v: string) => {
        if (!v) return true
        const n = Number(v)
        return (Number.isInteger(n) && n >= 0 && n <= 150) || '年龄范围 0 ~ 150'
      },
    ]
    const descRules = [(v: string) => v.length <= 255 || '简介不超过 255 个字符']

    const handleGenderConfirm = (values: (string | number)[]) => {
      form.gender = String(values[0]) as UserGender
      showGenderPicker.value = false
    }

    const handleDateChange = (value: string | string[]) => {
      const val = Array.isArray(value) ? value[0] : value
      if (val) form.birthday = val
      showDatePicker.value = false
    }

    const buildPayload = (): UserProfileUpdateRequest | null => {
      const payload: UserProfileUpdateRequest = {}
      if (form.nickname !== (user?.nickname ?? '')) payload.nickname = form.nickname
      if (form.email !== (user?.email ?? '')) payload.email = form.email
      if (form.phone !== (user?.phone ?? '')) payload.phone = form.phone
      if (form.gender !== (user?.gender ?? 'unknown')) payload.gender = form.gender
      if (form.age !== String(user?.age ?? '')) {
        payload.age = form.age ? Number(form.age) : 0
      }
      if (form.birthday !== (user?.birthday ?? '')) payload.birthday = form.birthday
      if (form.description !== (user?.description ?? '')) {
        payload.description = form.description
      }
      if (form.avatar !== (user?.avatar ?? '')) payload.avatar = form.avatar
      return Object.keys(payload).length > 0 ? payload : null
    }

    const handleSubmit = async () => {
      const valid = await formRef.value?.validate()
      if (!valid || submitting.value) return

      const payload = buildPayload()
      if (!payload) {
        Snackbar.warning('没有修改任何内容')
        return
      }

      submitting.value = true
      try {
        await updateCurrentUserProfileApi(payload)
        await authStore.fetchUserInfo()
        Snackbar.success('资料更新成功')
        router.back()
      } catch {
        // http 层已有全局 toast
      } finally {
        submitting.value = false
      }
    }

    const SectionTitle = (title: string) => (
      <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
        <span class="w-1 h-3.5 bg-blue-600 rounded-full" />
        {title}
      </h3>
    )

    return () => (
      <div class="min-h-full bg-slate-50 p-4 pb-24 space-y-4">
        {/* 头像 */}
        <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/60">
          {SectionTitle('头像')}
          <div class="mt-4 flex justify-center items-center">
            <AvatarUploader v-model={form.avatar} />
          </div>
        </div>

        {/* 基本信息 */}
        <VarForm ref={formRef}>
          <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/60">
            {SectionTitle('基本信息')}
            <VarSpace direction="column" size="16px">
              <VarInput
                v-model={form.nickname}
                placeholder="昵称"
                variant="outlined"
                clearable
                rules={nicknameRules}
              />
              <VarInput
                v-model={form.email}
                placeholder="邮箱"
                variant="outlined"
                clearable
                rules={emailRules}
              />
              <VarInput v-model={form.phone} placeholder="手机号" variant="outlined" clearable />
              <VarInput
                v-model={form.age}
                placeholder="年龄"
                variant="outlined"
                clearable
                type="number"
                rules={ageRules}
              />
              <VarInput
                modelValue={genderLabel.value}
                placeholder="性别"
                variant="outlined"
                readonly
                onClick={() => {
                  showGenderPicker.value = true
                }}
              />
              <VarInput
                modelValue={form.birthday}
                placeholder="生日 (yyyy-MM-dd)"
                variant="outlined"
                readonly
                clearable
                onClear={() => {
                  form.birthday = ''
                }}
                onClick={() => {
                  showDatePicker.value = true
                }}
              />
            </VarSpace>
          </div>

          {/* 个人简介 */}
          <div class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/60 mt-4">
            {SectionTitle('个人简介')}
            <VarInput
              v-model={form.description}
              placeholder="一句话介绍自己..."
              variant="outlined"
              textarea
              rows={3}
              rules={descRules}
            />
          </div>
        </VarForm>

        {/* 提交（底部悬浮按钮） */}
        <div class="fixed inset-x-0 bottom-0 z-20 px-4 pb-4 pt-2">
          <VarButton type="primary" block loading={submitting.value} onClick={handleSubmit}>
            保存修改
          </VarButton>
        </div>

        {/* 性别选择器 */}
        <VarPopup v-model:show={showGenderPicker.value} position="bottom">
          <VarPicker
            columns={[GENDER_OPTIONS.map((o) => ({ text: o.text, value: o.value }))]}
            onConfirm={handleGenderConfirm}
            onCancel={() => {
              showGenderPicker.value = false
            }}
          />
        </VarPopup>

        {/* 日期选择器 */}
        <VarPopup v-model:show={showDatePicker.value} position="bottom">
          <VarDatePicker
            modelValue={form.birthday || new Date().toISOString().slice(0, 10)}
            onChange={handleDateChange}
          />
        </VarPopup>
      </div>
    )
  },
})
