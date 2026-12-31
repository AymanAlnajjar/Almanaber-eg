<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    use HasFactory;

    /** Where a person appears in the team section of the About page. */
    public const GROUPS = [
        'head' => 'Head',
        'ceo' => 'CEO',
        'technical_manager' => 'Technical Manager',
        'team_lead' => 'Team Lead',
    ];

    protected $fillable = [
        'name_en',
        'name_ar',
        'position_en',
        'position_ar',
        'team_group',
        'bio_en',
        'bio_ar',
        'image',
        'email',
        'phone',
        'linkedin',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];
}
