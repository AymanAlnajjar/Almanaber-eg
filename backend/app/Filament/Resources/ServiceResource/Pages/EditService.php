<?php

namespace App\Filament\Resources\ServiceResource\Pages;

use App\Filament\Resources\ServiceResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditService extends EditRecord
{
    protected static string $resource = ServiceResource::class;

    protected function mutateFormDataBeforeFill(array $data): array
    {
        // Saved images are displayed separately. The uploaders only handle new files.
        unset($data['icon'], $data['background_image'], $data['showcase_image']);

        return $data;
    }

    protected function afterSave(): void
    {
        foreach (['icon', 'background_image', 'showcase_image'] as $field) {
            $this->data[$field] = [];
            $this->data['remove_' . $field] = false;
        }
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
