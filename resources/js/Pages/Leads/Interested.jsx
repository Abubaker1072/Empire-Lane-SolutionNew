import { useState } from 'react'
import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '@/Components/Layout/AppLayout'
import { Button } from '@/Components/ui/button'
import { Input } from '@/Components/ui/input'
import { Badge } from '@/Components/ui/badge'
import { Search, Send, Star, CheckCircle2, Eye } from 'lucide-react'

export default function Interested({ leads, filters }) {
  const [search, setSearch] = useState(filters?.search || '')

  const handleSearch = (e) => {
    e.preventDefault()
    router.get('/interested-leads', { search }, { preserveState: true })
  }

  const handlePushAdmin = (leadId) => {
    router.post(`/leads/${leadId}/push-admin`, {}, { preserveScroll: true })
  }

  return (
    <AppLayout title="Interested Leads">
      <Head title="Interested Leads" />
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500" />
              Interested Leads
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Leads pushed to Interested. You can also push them to Admin.
            </p>
          </div>
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search interested leads..."
                className="pl-9 w-64"
              />
            </div>
            <Button type="submit" variant="outline">Search</Button>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">Lead Name</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Company</th>
                  <th className="px-4 py-3 font-medium">Pushed By</th>
                  <th className="px-4 py-3 font-medium">Admin Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {leads.data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No interested leads yet. Push leads from All Leads or Groups.
                    </td>
                  </tr>
                ) : (
                  leads.data.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        {lead.full_name || `${lead.first_name || ''} ${lead.last_name || ''}`.trim() || 'Unnamed'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <div>{lead.primary_email || lead.emails?.[0]?.email || '—'}</div>
                        <div className="text-xs text-slate-400">{lead.primary_phone || lead.phones?.[0]?.phone || ''}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{lead.company || '—'}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {lead.pushed_by_interested_user?.name || '—'}
                      </td>
                      <td className="px-4 py-3">
                        {lead.pushed_to_admin ? (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Pushed to Admin
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-slate-500">Not Pushed</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/leads/${lead.id}`}>
                            <Button size="sm" variant="ghost">
                              <Eye className="w-4 h-4 mr-1" /> View
                            </Button>
                          </Link>
                          {!lead.pushed_to_admin && (
                            <Button size="sm" onClick={() => handlePushAdmin(lead.id)}>
                              <Send className="w-3.5 h-3.5 mr-1" /> Push to Admin
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
