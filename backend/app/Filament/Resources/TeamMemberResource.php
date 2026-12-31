<?php

namespace App\Filament\Resources;

use App\Filament\Resources\TeamMemberResource\Pages;
use App\Models\TeamMember;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class TeamMemberResource extends Resource
{
    protected static ?string $model = TeamMember::class;

    protected static ?string $navigationIcon = 'heroicon-o-users';

    protected static ?string $navigationLabel = 'Team Members';

    protected static ?string $navigationGroup = 'Content Management';

    protected static ?int $navigationSort = 5;

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Select::make('team_group')
                    ->label('Group')
                    ->options(TeamMember::GROUPS)
                    ->required()
                    ->native(false)
                    ->helperText('Where this person appears in the team section of the About page')
                    ->columnSpanFull(),
                Forms\Components\Tabs::make('Team Member Details')
                    ->tabs([
                        Forms\Components\Tabs\Tab::make('English')
                            ->schema([
                                Forms\Components\TextInput::make('name_en')
                                    ->label('Name (English)')
                                    ->required()
                                    ->maxLength(255),
                                Forms\Components\TextInput::make('position_en')
                                    ->label('Position (English)')
                                    ->required()
                                    ->maxLength(255),
                                Forms\Components\Textarea::make('bio_en')
                                    ->label('Bio (English)')
                                    ->rows(4)
                                    ->maxLength(1000),
                            ]),
                        Forms\Components\Tabs\Tab::make('Arabic')
                            ->schema([
                                Forms\Components\TextInput::make('name_ar')
                                    ->label('Name (Arabic)')
                                    ->required()
                                    ->maxLength(255),
                                Forms\Components\TextInput::make('position_ar')
                                    ->label('Position (Arabic)')
                                    ->required()
                                    ->maxLength(255),
                                Forms\Components\Textarea::make('bio_ar')
                                    ->label('Bio (Arabic)')
                                    ->rows(4)
                                    ->maxLength(1000),
                            ]),
                        Forms\Components\Tabs\Tab::make('Image & Contact')
                            ->schema([
                                Forms\Components\FileUpload::make('image')
                                    ->label('Photo')
                                    ->image()
                                    ->directory('team-members')
                                    ->imageEditor()
                                    ->imageEditorAspectRatios([null, '4:5'])
                                    ->helperText('Optional. Upright photos (4:5) fit best; without one, a plain figure is shown'),
                                Forms\Components\TextInput::make('email')
                                    ->label('Email')
                                    ->helperText('For internal use, not shown on the website')
                                    ->email()
                                    ->maxLength(255),
                                Forms\Components\TextInput::make('phone')
                                    ->label('Phone')
                                    ->helperText('For internal use, not shown on the website')
                                    ->tel()
                                    ->maxLength(255),
                                Forms\Components\TextInput::make('linkedin')
                                    ->label('LinkedIn Profile URL')
                                    ->url()
                                    ->maxLength(255)
                                    ->placeholder('https://linkedin.com/in/username'),
                            ]),
                        Forms\Components\Tabs\Tab::make('Settings')
                            ->schema([
                                Forms\Components\Toggle::make('is_active')
                                    ->label('Active')
                                    ->default(true)
                                    ->helperText('Only active members will be displayed on the website'),
                                Forms\Components\TextInput::make('sort_order')
                                    ->label('Sort Order')
                                    ->numeric()
                                    ->default(0)
                                    ->helperText('Lower numbers appear first'),
                            ]),
                    ])
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('image')
                    ->label('Photo')
                    ->circular()
                    ->size(60),
                Tables\Columns\TextColumn::make('name_en')
                    ->label('Name (EN)')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('name_ar')
                    ->label('Name (AR)')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('team_group')
                    ->label('Group')
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => TeamMember::GROUPS[$state] ?? $state)
                    ->placeholder('Not set')
                    ->sortable(),
                Tables\Columns\TextColumn::make('position_en')
                    ->label('Position (EN)')
                    ->searchable(),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean(),
                Tables\Columns\TextColumn::make('sort_order')
                    ->label('Order')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->filters([
                Tables\Filters\SelectFilter::make('team_group')
                    ->label('Group')
                    ->options(TeamMember::GROUPS),
                Tables\Filters\TernaryFilter::make('is_active')
                    ->label('Active Status')
                    ->placeholder('All members')
                    ->trueLabel('Active only')
                    ->falseLabel('Inactive only'),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->reorderable('sort_order');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTeamMembers::route('/'),
            'create' => Pages\CreateTeamMember::route('/create'),
            'edit' => Pages\EditTeamMember::route('/{record}/edit'),
        ];
    }
}
