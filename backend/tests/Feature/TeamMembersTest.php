<?php

namespace Tests\Feature;

use App\Filament\Resources\TeamMemberResource\Pages\CreateTeamMember;
use App\Filament\Resources\TeamMemberResource\Pages\ListTeamMembers;
use App\Models\TeamMember;
use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class TeamMembersTest extends TestCase
{
    use RefreshDatabase;

    private function member(array $values = []): TeamMember
    {
        return TeamMember::create($values + [
            'name_en' => 'Test Person',
            'name_ar' => 'شخص تجريبي',
            'position_en' => 'Test title',
            'position_ar' => 'مسمى تجريبي',
        ]);
    }

    private function openAdminPanel(): void
    {
        Filament::setCurrentPanel(Filament::getPanel('admin'));
        $this->actingAs(User::factory()->create());
    }

    public function test_the_public_list_has_the_group_but_no_contact_details(): void
    {
        $member = $this->member([
            'team_group' => 'ceo',
            'email' => 'person@example.com',
            'phone' => '000',
        ]);

        $list = $this->getJson('/api/team-members')->assertOk()
            ->assertJsonPath('0.group', 'ceo')
            ->assertJsonPath('0.image', null)
            ->json('0');
        $single = $this->getJson("/api/team-members/{$member->id}")->assertOk()->json();

        foreach ([$list, $single] as $data) {
            $this->assertArrayNotHasKey('email', $data);
            $this->assertArrayNotHasKey('phone', $data);
        }
    }

    public function test_an_editor_can_add_a_person_with_a_group_and_no_photo(): void
    {
        $this->openAdminPanel();

        Livewire::test(CreateTeamMember::class)
            ->fillForm([
                'name_en' => 'Test Person',
                'name_ar' => 'شخص تجريبي',
                'position_en' => 'Test title',
                'position_ar' => 'مسمى تجريبي',
                'team_group' => 'technical_manager',
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('team_members', ['team_group' => 'technical_manager', 'image' => null]);
    }

    public function test_a_group_is_required(): void
    {
        $this->openAdminPanel();

        Livewire::test(CreateTeamMember::class)
            ->fillForm(['team_group' => null])
            ->call('create')
            ->assertHasFormErrors(['team_group' => 'required']);
    }

    public function test_the_admin_list_can_be_filtered_by_group(): void
    {
        $this->openAdminPanel();
        $lead = $this->member(['team_group' => 'team_lead']);
        $ceo = $this->member(['team_group' => 'ceo']);

        Livewire::test(ListTeamMembers::class)
            ->assertCanSeeTableRecords([$lead, $ceo])
            ->filterTable('team_group', 'ceo')
            ->assertCanSeeTableRecords([$ceo])
            ->assertCanNotSeeTableRecords([$lead]);
    }
}
