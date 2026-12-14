<?php

namespace Tests\Feature;

use App\Filament\Resources\ServiceResource\Pages\EditService;
use App\Models\Service;
use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

class ServiceImagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Filament::setCurrentPanel(Filament::getPanel('admin'));
        $this->actingAs(User::factory()->create());
        Storage::fake('public');
    }

    public function test_a_missing_background_is_preserved_until_the_editor_removes_it(): void
    {
        $service = $this->createService();

        Livewire::test(EditService::class, ['record' => $service->getRouteKey()])
            ->assertSeeHtml('src="/storage/services/backgrounds/previous.jpeg"')
            ->set('data.sort_order', 3)
            ->call('save')
            ->assertHasNoErrors();

        $this->assertSame('/storage/services/backgrounds/previous.jpeg', $service->fresh()->background_image);

        Livewire::test(EditService::class, ['record' => $service->getRouteKey()])
            ->set('data.remove_background_image', true)
            ->call('save')
            ->assertHasNoErrors()
            ->assertDontSeeHtml('src="/storage/services/backgrounds/previous.jpeg"');

        $service->refresh();
        $this->assertNull($service->background_image);
        $this->assertSame('services/icons/current.png', $service->icon);
        $this->assertSame(3, $service->sort_order);
    }

    public function test_an_editor_can_upload_a_replacement_without_loading_the_old_image(): void
    {
        $service = $this->createService();

        Livewire::test(EditService::class, ['record' => $service->getRouteKey()])
            ->set('data.background_image', [UploadedFile::fake()->image('replacement.png')])
            ->call('save')
            ->assertHasNoErrors()
            ->assertSet('data.background_image', []);

        $service->refresh();
        $this->assertStringStartsWith('services/backgrounds/', $service->background_image);
        Storage::disk('public')->assertExists($service->background_image);
        $this->assertSame('services/icons/current.png', $service->icon);
    }

    public function test_the_homepage_showcase_image_is_uploaded_and_exposed_by_the_api(): void
    {
        $service = $this->createService();

        Livewire::test(EditService::class, ['record' => $service->getRouteKey()])
            ->set('data.showcase_image', [UploadedFile::fake()->image('drawing.png')])
            ->call('save')
            ->assertHasNoErrors()
            ->assertSet('data.showcase_image', []);

        $service->refresh();
        $this->assertStringStartsWith('services/showcase/', $service->showcase_image);
        Storage::disk('public')->assertExists($service->showcase_image);
        $this->assertSame('/storage/services/backgrounds/previous.jpeg', $service->background_image);

        $this->getJson('/api/services')
            ->assertOk()
            ->assertJsonPath('0.showcase_image', fn ($url) => str_contains($url, 'services/showcase/'));
    }

    private function createService(): Service
    {
        return Service::create([
            'title_en' => 'Engineering',
            'title_ar' => 'الهندسة',
            'description_en' => 'Engineering services',
            'description_ar' => 'خدمات هندسية',
            'details_en' => '<p>Engineering service details.</p>',
            'details_ar' => '<p>تفاصيل الخدمات الهندسية.</p>',
            'icon' => 'services/icons/current.png',
            'background_image' => '/storage/services/backgrounds/previous.jpeg',
        ]);
    }
}
