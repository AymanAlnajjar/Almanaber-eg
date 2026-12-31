<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TeamMember;
use Illuminate\Http\Request;

class TeamMemberController extends Controller
{
    /**
     * Get all active team members ordered by sort_order
     */
    public function index()
    {
        $teamMembers = TeamMember::where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->get()
            ->map(fn (TeamMember $member) => $this->publicData($member));

        return response()->json($teamMembers);
    }

    /**
     * Get a single team member by ID
     */
    public function show($id)
    {
        $member = TeamMember::find($id);

        if (!$member) {
            return response()->json(['message' => 'Team member not found'], 404);
        }

        return response()->json($this->publicData($member));
    }

    /**
     * Email and phone stay in the admin panel; the website never shows them.
     */
    private function publicData(TeamMember $member): array
    {
        return [
            'id' => $member->id,
            'group' => $member->team_group,
            'name_en' => $member->name_en,
            'name_ar' => $member->name_ar,
            'position_en' => $member->position_en,
            'position_ar' => $member->position_ar,
            'bio_en' => $member->bio_en,
            'bio_ar' => $member->bio_ar,
            'image' => $this->storageUrl($member->image),
            'linkedin' => $member->linkedin,
            'sort_order' => $member->sort_order,
        ];
    }
}
