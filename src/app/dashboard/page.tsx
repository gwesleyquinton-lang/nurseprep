import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import AppShell from '@/components/AppShell'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: classes } = await supabase
    .from('classes')
    .select(`*, units(*, flashcards(*), questions(*))`)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  return (
    <AppShell
      initialUser={{ id: user.id, email: user.email ?? '', name: profile?.name ?? 'Student' }}
      initialClasses={classes ?? []}
    />
  )
}
