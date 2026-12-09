import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { ChangePasswordForm } from './change-password-form'
import { ProfileForm } from './profile-form'
import {
  changePasswordFormSchema,
  ChangePasswordFormValues,
  defaultChangePasswordFormValues,
  defaultProfileFormValues,
  profileFormSchema,
  ProfileFormValues,
} from './profile-form-schema'
import { ProfileOverviewCard } from './profile-overview-card'

import { PageHeader } from '@/components/layout/page-header'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/context/auth-context'
import {
  useGetMe,
  useUpdateMePartial,
  useUpdateMePassword,
} from '@/hooks/data/me'
import { toSupportedLocale } from '@/lib/locale'
import { isSsoManaged } from '@/lib/sso'
import { zodFormResolver } from '@/lib/zod-resolver'

export function ProfilePage(): React.ReactElement {
  const { t } = useTranslation()
  const { logout } = useAuth()

  const { data: currentUser } = useGetMe()
  const { mutate: updateCurrentUser, isPending } = useUpdateMePartial({
    successToast: 'profile.updateSuccess',
    errorToast: 'profile.saveError',
  })
  const { mutate: updateCurrentUserPassword, isPending: isPasswordPending } =
    useUpdateMePassword({
      successToast: 'profile.tabs.changePassword.form.updateSuccess',
      errorToast: 'profile.tabs.changePassword.form.saveError',
    })

  const initialValues: ProfileFormValues = {
    ...defaultProfileFormValues,
    firstName: currentUser.firstName ?? '',
    lastName: currentUser.lastName ?? '',
    email: currentUser.email ?? '',
    phone: currentUser.phone ?? '',
    mobile: currentUser.mobile ?? '',
    locale: toSupportedLocale(currentUser.locale),
  }

  const form = useForm<ProfileFormValues>({
    resolver: zodFormResolver(profileFormSchema),
    defaultValues: initialValues,
  })

  const { dirtyFields } = form.formState

  const changePasswordForm = useForm<ChangePasswordFormValues>({
    resolver: zodFormResolver(changePasswordFormSchema),
    mode: 'onBlur',
    defaultValues: defaultChangePasswordFormValues,
  })

  function handleSubmit(values: ProfileFormValues): void {
    const changedValues = Object.fromEntries(
      (Object.keys(dirtyFields) as Array<keyof ProfileFormValues>)
        .filter(field => dirtyFields[field])
        .map(field => [field, values[field]]),
    ) as Partial<ProfileFormValues>

    if (Object.keys(changedValues).length === 0) return

    updateCurrentUser(
      { body: changedValues },
      {
        onSuccess: () => {
          form.reset(values)
        },
      },
    )
  }

  function handleChangePasswordSubmit(values: ChangePasswordFormValues): void {
    updateCurrentUserPassword(
      {
        body: {
          password: values.newPassword,
          verification: values.currentPassword,
        },
      },
      {
        onSuccess: () => {
          changePasswordForm.reset(defaultChangePasswordFormValues)
          // The password already changed, so the current session is stale.
          logout()
        },
      },
    )
  }

  const tabs = {
    generalSettings: 'general-settings',
    changePassword: 'change-password',
  } as const

  const isSso = isSsoManaged(currentUser.source)

  return (
    <PageWrapper>
      <PageHeader title={t('profile.title')} />

      <div className="flex flex-col gap-2 lg:flex-row lg:gap-6">
        <ProfileOverviewCard currentUser={currentUser} />

        <Card className="w-full justify-center">
          <CardContent className="flex flex-col items-center gap-6">
            <Tabs defaultValue={tabs.generalSettings} className="w-full p-2">
              <TabsList
                variant="line"
                className="border-foreground/10 w-full border-b"
              >
                <TabsTrigger value={tabs.generalSettings}>
                  {t('profile.tabs.generalSettings.title')}
                </TabsTrigger>

                {!isSso && (
                  <TabsTrigger value={tabs.changePassword}>
                    {t('profile.tabs.changePassword.title')}
                  </TabsTrigger>
                )}
              </TabsList>

              <TabsContent
                value={tabs.generalSettings}
                className="mt-6 min-h-[355px]"
              >
                <ProfileForm
                  form={form}
                  onSubmit={handleSubmit}
                  isSubmitting={isPending}
                  ssoProvider={currentUser.source}
                />
              </TabsContent>

              {!isSso && (
                <TabsContent
                  value={tabs.changePassword}
                  className="mt-6 min-h-[355px]"
                >
                  <ChangePasswordForm
                    form={changePasswordForm}
                    onSubmit={handleChangePasswordSubmit}
                    isSubmitting={isPasswordPending}
                  />
                </TabsContent>
              )}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  )
}
