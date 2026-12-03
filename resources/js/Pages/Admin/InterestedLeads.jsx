import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import AdminLayout from '@/Components/Layout/AdminLayout'
import { Button } from '@/Components/ui/button'
import { Input } from '@/Components/ui/input'
import { Badge } from '@/Components/ui/badge'
import { Search, Star, Save } from 'lucide-react'

export default function InterestedLeads({ leads, filters }) {
  const [search, setSearch] = useState(filters?.search || '')
  const [remarks, setRemarks] = useState(() => {
    const initial = {}
    leads.data.forEach((l) => {
      initial[l.id] = l.admin_remark || ''
    })
    return initial
  })

  const handleSearch = (e) => {
    e.preventDefault()
    router.get('/admin/interested-leads', { search }, { preserveState: true })
  }

  const handleSaveRemark = (leadId) => {
    router.post(`/admin/interested-leads/${leadId}/remark`, {
      admin_remark: remarks[leadId] || '',
    }, { preserveScroll: true })
  }

  return (
    <AdminLayout title="Interested Leads">
      <Head title="Admin - Interested Leads" />
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500" />
              Interested &amp; Pushed Leads
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Leads pushed by agents, with agent name and admin remarks.
            </p>
          </div>
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search leads..."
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
                  <th className="px-4 py-3 font-medium">Agent Name</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium min-w-[280px]">Note / Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {leads.data.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No leads pushed to Admin yet.
                    </td>
                  </tr>
                ) : (
                  leads.data.map((lead) => {
                    const agentName = lead.pushed_by_admin_user?.name || lead.pushed_by_interested_user?.name || '—'
                    return (
                      <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                          {lead.full_name || `${lead.first_name || ''} ${lead.last_name || ''}`.trim() || 'Unnamed'}
                          {lead.company && <div className="text-xs text-slate-400">{lead.company}</div>}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          <div>{lead.primary_email || lead.emails?.[0]?.email || '—'}</div>
                          <div className="text-xs text-slate-400">{lead.primary_phone || lead.phones?.[0]?.phone || ''}</div>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">
                          {agentName}
                        </td>
                        <td className="px-4 py-3">
                          {lead.pushed_to_admin ? (
                            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                              Pushed to Admin
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              Interested
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Input
                              value={remarks[lead.id] ?? ''}
                              onChange={(e) => setRemarks({ ...remarks, [lead.id]: e.target.value })}
                              placeholder="Add note / remark..."
                              className="h-8 text-xs"
                            />
                            <Button size="sm" variant="outline" className="h-8 px-2.5" onClick={() => handleSaveRemark(lead.id)}>
                              <Save className="w-3.5 h-3.5 mr-1" /> Save
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
