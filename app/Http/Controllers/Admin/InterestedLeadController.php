<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InterestedLeadController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');

        $leads = Lead::withoutGlobalScopes()
            ->with(['emails', 'phones', 'pushedByAdminUser:id,name', 'pushedByInterestedUser:id,name'])
            ->where(function ($q) {
                $q->where('pushed_to_admin', true)
                  ->orWhere('is_interested', true);
            })
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('company', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('pushed_to_admin_at')
            ->orderByDesc('pushed_to_interested_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/InterestedLeads', [
            'leads' => $leads,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function updateRemark(Request $request, Lead $lead)
    {
        $validated = $request->validate([
            'admin_remark' => 'nullable|string|max:2000',
        ]);

        $lead->update([
            'admin_remark' => $validated['admin_remark'],
        ]);

        return back()->with('success', 'Remark updated.');
    }
}
