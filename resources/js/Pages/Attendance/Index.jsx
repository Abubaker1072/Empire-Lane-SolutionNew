import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import AppLayout from '@/Components/Layout/AppLayout'
import { Button } from '@/Components/ui/button'
import { Input } from '@/Components/ui/input'
import { Badge } from '@/Components/ui/badge'
import { Clock, LogIn, LogOut, Calendar, Users } from 'lucide-react'

function formatTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function Index({ users, logs, selectedDate }) {
  const [date, setDate] = useState(selectedDate || '')

  const handleCheckIn = (userId) => {
    router.post('/attendance/check-in', { user_id: userId }, { preserveScroll: true })
  }

  const handleCheckOut = (userId) => {
    router.post('/attendance/check-out', { user_id: userId }, { preserveScroll: true })
  }

  const handleDateChange = (e) => {
    const newDate = e.target.value
    setDate(newDate)
    router.get('/attendance', { date: newDate }, { preserveState: true })
  }

  return (
    <AppLayout title="Attendance">
      <Head title="Attendance" />
      <div className="p-6 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-6 h-6 text-indigo-500" />
            Attendance &amp; Check-In / Check-Out
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Check in and check out users. Check-ins after 09:30 AM are automatically marked as Late.
          </p>
        </div>

        {/* Users Check-In / Check-Out Panel */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
            <Users className="w-4 h-4 text-indigo-500" />
            Today&apos;s User Check-In / Check-Out
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Check-In</th>
                  <th className="px-4 py-3 font-medium">Check-Out</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((u) => {
                  const att = u.today_attendance
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        <div>{u.name}</div>
                        <div className="text-xs text-slate-400">{u.email}</div>
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">{u.role || 'User'}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{formatTime(att?.check_in_at)}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{formatTime(att?.check_out_at)}</td>
                      <td className="px-4 py-3">
                        {!att ? (
                          <Badge variant="outline" className="text-slate-500">Not Checked In</Badge>
                        ) : att.status === 'late' ? (
                          <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">Late</Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Present</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant={att?.check_in_at ? 'outline' : 'default'}
                            disabled={!!att?.check_in_at}
                            onClick={() => handleCheckIn(u.id)}
                          >
                            <LogIn className="w-3.5 h-3.5 mr-1" /> Check In
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!att?.check_in_at || !!att?.check_out_at}
                            onClick={() => handleCheckOut(u.id)}
                          >
                            <LogOut className="w-3.5 h-3.5 mr-1" /> Check Out
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attendance Log */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
              <Calendar className="w-4 h-4 text-indigo-500" />
              Attendance History
            </div>
            <Input
              type="date"
              value={date}
              onChange={handleDateChange}
              className="w-44 h-8 text-xs"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Check-In Time</th>
                  <th className="px-4 py-3 font-medium">Check-Out Time</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {logs.data.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No attendance records for this date.
                    </td>
                  </tr>
                ) : (
                  logs.data.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        {log.user?.name || 'Unknown'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {log.date ? new Date(log.date).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{formatTime(log.check_in_at)}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{formatTime(log.check_out_at)}</td>
                      <td className="px-4 py-3">
                        {log.status === 'late' ? (
                          <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">Late</Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Present</Badge>
                        )}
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
