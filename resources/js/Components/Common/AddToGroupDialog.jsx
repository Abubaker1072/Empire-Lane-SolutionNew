import { useEffect, useMemo, useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/Components/ui/dialog'
import { Button } from '@/Components/ui/button'
import { Search, Check } from 'lucide-react'
import { toast } from 'sonner'

const csrf = () => document.querySelector('meta[name=csrf-token]')?.content

// Pick an existing group (searchable) or type a new name to create one, then
// add `leadIds` to it. Calls onAdded(group, count) on success.
export default function AddToGroupDialog({ open, onOpenChange, leadIds, onAdded }) {
  const [groups, setGroups]           = useState([])
  const [loadingGroups, setLoading]   = useState(false)
  const [search, setSearch]           = useState('')
  const [chosenGroupId, setChosen]    = useState(null)
  const [newGroupName, setNewName]    = useState('')
  const [saving, setSaving]           = useState(false)

  useEffect(() => {
    if (!open) return
    setSearch('')
    setChosen(null)
    setNewName('')
    setLoading(true)
    fetch('/groups/list', { headers: { Accept: 'application/json' } })
      .then(r => r.json())
      .then(setGroups)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [open])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? groups.filter(g => g.name.toLowerCase().includes(q)) : groups
  }, [groups, search])

  const count    = leadIds.length
  const creating = !chosenGroupId && newGroupName.trim() !== ''

  const submit = async () => {
    if (!chosenGroupId && !creating) return
    setSaving(true)
    try {
      const res = await fetch('/leads/bulk-add-to-group', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-CSRF-TOKEN': csrf(),
        },
        body: JSON.stringify({
          lead_ids: leadIds,
          group_id: chosenGroupId,
          group_name: creating ? newGroupName.trim() : null,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error(data.error)
      onAdded?.(data.group, data.count)
      onOpenChange(false)
    } catch {
      toast.error('Failed to add leads to group')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold">
            Add {count} lead{count !== 1 ? 's' : ''} to Group
          </DialogTitle>
        </DialogHeader>

        {groups.length > 0 && (
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search groups…"
              autoFocus
              className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-300"
            />
          </div>
        )}

        <div className="space-y-1.5 max-h-52 overflow-y-auto">
          {loadingGroups && groups.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">Loading groups…</p>
          )}
          {!loadingGroups && groups.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">No groups yet. Create one below.</p>
          )}
          {groups.length > 0 && filtered.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-4">No groups match “{search}”.</p>
          )}
          {filtered.map(g => (
            <button
              key={g.id}
              type="button"
              onClick={() => { setChosen(g.id); setNewName('') }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${
                chosenGroupId === g.id
                  ? 'border-brand-300 bg-brand-50'
                  : 'border-slate-100 hover:border-slate-200'
              }`}
            >
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: g.color }} />
              <span className="text-[13px] font-medium text-slate-700 flex-1 truncate">{g.name}</span>
              <span className="text-[11px] text-slate-400 shrink-0">{g.leads_count} leads</span>
              {chosenGroupId === g.id && (
                <div className="w-4 h-4 rounded-full bg-brand-600 flex items-center justify-center shrink-0">
                  <Check size={10} className="text-white" strokeWidth={3} />
                </div>
              )}
            </button>
          ))}
        </div>

        <div>
          <div className="flex items-center gap-2 my-1">
            <div className="h-px flex-1 bg-slate-100" />
            <span className="text-[10px] uppercase tracking-wide text-slate-400">or create new</span>
            <div className="h-px flex-1 bg-slate-100" />
          </div>
          <input
            type="text"
            value={newGroupName}
            onChange={e => { setNewName(e.target.value); if (e.target.value.trim()) setChosen(null) }}
            onKeyDown={e => { if (e.key === 'Enter' && newGroupName.trim()) submit() }}
            placeholder="New group name…"
            maxLength={100}
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-300"
          />
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={(!chosenGroupId && !newGroupName.trim()) || saving || count === 0}
            className="h-8 text-xs"
            onClick={submit}
          >
            {saving ? 'Adding…' : creating ? 'Create & Add' : 'Add to Group'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
