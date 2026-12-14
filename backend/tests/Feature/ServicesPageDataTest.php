<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ServicesPageDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_services_api_returns_the_question_line(): void
    {
        Service::create([
            'title_en' => 'Fire & Life Safety',
            'title_ar' => 'السلامة والحماية من الحريق',
            'description_en' => 'd',
            'description_ar' => 'd',
            'details_en' => 'd',
            'details_ar' => 'd',
            'question_en' => 'Can the building be evacuated safely?',
            'question_ar' => 'هل يتيح المبنى إخلاءً آمنًا؟',
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $this->getJson('/api/services')
            ->assertOk()
            ->assertJsonPath('0.question_en', 'Can the building be evacuated safely?')
            ->assertJsonPath('0.question_ar', 'هل يتيح المبنى إخلاءً آمنًا؟');
    }

    public function test_fls_tags_are_relinked_to_fire_life_safety(): void
    {
        Service::create([
            'title_en' => 'Fire & Life Safety', 'title_ar' => 'x', 'slug_en' => 'fire-life-safety',
            'description_en' => 'd', 'description_ar' => 'd', 'details_en' => 'd', 'details_ar' => 'd',
            'is_active' => true, 'sort_order' => 1,
        ]);
        $tagged = Project::create(['name_en' => 'A', 'name_ar' => 'A', 'area_en' => '', 'area_ar' => '',
            'location_en' => '', 'location_ar' => '', 'mission_en' => '', 'mission_ar' => '',
            'types' => ['housing'], 'services' => ['mep-design', 'fls'], 'is_published' => true]);
        $other = Project::create(['name_en' => 'B', 'name_ar' => 'B', 'area_en' => '', 'area_ar' => '',
            'location_en' => '', 'location_ar' => '', 'mission_en' => '', 'mission_ar' => '',
            'types' => ['housing'], 'services' => ['mep-design'], 'is_published' => true]);

        $migration = require database_path('migrations/2026_12_15_000100_relink_fls_projects_to_fire_life_safety.php');
        $migration->up();

        $this->assertSame(['mep-design', 'fire-life-safety'], $tagged->fresh()->services);
        $this->assertSame(['mep-design'], $other->fresh()->services);
    }
}
