<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    /**
     * Late threshold (09:30:00). Check-ins after this time are marked as 'late'.
     */
    private const LATE_THRESHOLD = '09:30:00';

    public function index(Request $request)
    {
        $date = $request->input('date', Carbon::today()->toDateString());
        $user = $request->user();
        $organizationId = $user->organization_id;

        $users = User::query()
            ->when($organizationId, fn ($q) => $q->where('organization_id', $organizationId))
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'role']);

        $todayAttendances = Attendance::query()
            ->whereDate('date', Carbon::today())
            ->when($organizationId, fn ($q) => $q->where('organization_id', $organizationId))
            ->get()
            ->keyBy('user_id');

        $usersWithToday = $users->map(function ($u) use ($todayAttendances) {
            $att = $todayAttendances->get($u->id);
            return [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'today_attendance' => $att ? [
                    'id' => $att->id,
                    'check_in_at' => $att->check_in_at?->toIso8601String(),
                    'check_out_at' => $att->check_out_at?->toIso8601String(),
                    'status' => $att->status,
                ] : null,
            ];
        });

        $logs = Attendance::query()
            ->with('user:id,name,email,role')
            ->when($organizationId, fn ($q) => $q->where('organization_id', $organizationId))
            ->when($date, fn ($q) => $q->whereDate('date', $date))
            ->orderByDesc('date')
            ->orderByDesc('check_in_at')
            ->paginate(30)
            ->withQueryString();

        return Inertia::render('Attendance/Index', [
            'users' => $usersWithToday,
            'logs' => $logs,
            'selectedDate' => $date,
        ]);
    }

    public function checkIn(Request $request)
    {
        $request->validate([
            'user_id' => 'nullable|exists:users,id',
        ]);

        $targetUserId = $request->input('user_id', $request->user()->id);
        $targetUser = User::findOrFail($targetUserId);
        $today = Carbon::today()->toDateString();
        $now = Carbon::now();

        $status = $now->format('H:i:s') > self::LATE_THRESHOLD ? 'late' : 'present';

        $attendance = Attendance::firstOrCreate(
            [
                'user_id' => $targetUser->id,
                'date' => $today,
            ],
            [
                'organization_id' => $targetUser->organization_id,
                'check_in_at' => $now,
                'status' => $status,
            ]
        );

        if (!$attendance->check_in_at) {
            $attendance->update([
                'check_in_at' => $now,
                'status' => $status,
            ]);
        }

        return back()->with('success', "{$targetUser->name} checked in ({$attendance->status}).");
    }

    public function checkOut(Request $request)
    {
        $request->validate([
            'user_id' => 'nullable|exists:users,id',
        ]);

        $targetUserId = $request->input('user_id', $request->user()->id);
        $targetUser = User::findOrFail($targetUserId);
        $today = Carbon::today()->toDateString();

        $attendance = Attendance::where('user_id', $targetUser->id)
            ->whereDate('date', $today)
            ->first();

        if (!$attendance) {
            return back()->with('error', "{$targetUser->name} has not checked in today.");
        }

        $attendance->update([
            'check_out_at' => Carbon::now(),
        ]);

        return back()->with('success', "{$targetUser->name} checked out.");
    }
}
