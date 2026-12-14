<?php

namespace App\Filament\Resources;

use App\Filament\Resources\ServiceResource\Pages;
use App\Filament\Resources\ServiceResource\RelationManagers;
use App\Models\Service;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Forms\Get;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\HtmlString;

class ServiceResource extends Resource
{
    protected static ?string $model = Service::class;

    protected static ?string $navigationIcon = 'heroicon-o-wrench-screwdriver';

    protected static ?string $navigationLabel = 'Services';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Tabs::make('Service Details')
                    ->tabs([
                        // English Tab
                        Forms\Components\Tabs\Tab::make('English')
                            ->schema([
                                Forms\Components\TextInput::make('title_en')
                                    ->label('Title (English)')
                                    ->required()
                                    ->maxLength(255),
                                Forms\Components\Textarea::make('description_en')
                                    ->label('Description (English)')
                                    ->required()
                                    ->rows(3)
                                    ->maxLength(500)
                                    ->helperText('Used for the service listing and as the default card summary.'),
                                Forms\Components\Textarea::make('card_summary_en')
                                    ->label('Expanded card summary (English)')
                                    ->rows(3)
                                    ->maxLength(500)
                                    ->helperText('Leave blank to use the English description.'),
                                Forms\Components\TextInput::make('question_en')
                                    ->label('Services page question (English)')
                                    ->maxLength(120)
                                    ->helperText('One short client question shown next to the service on the Services page, e.g. "Can the building be evacuated safely?"'),
                                Forms\Components\Repeater::make('card_bullets_en')
                                    ->label('Expanded card bullet points (English)')
                                    ->simple(Forms\Components\TextInput::make('point')->required()->maxLength(255))
                                    ->defaultItems(0)
                                    ->addActionLabel('Add bullet point'),
                                Forms\Components\RichEditor::make('details_en')
                                    ->label('Details (English)')
                                    ->required()
                                    ->columnSpanFull()
                                    ->helperText('Full details displayed on service page'),
                            ]),

                        // Arabic Tab
                        Forms\Components\Tabs\Tab::make('Arabic')
                            ->schema([
                                Forms\Components\TextInput::make('title_ar')
                                    ->label('Title (Arabic)')
                                    ->required()
                                    ->maxLength(255),
                                Forms\Components\Textarea::make('description_ar')
                                    ->label('Description (Arabic)')
                                    ->required()
                                    ->rows(3)
                                    ->maxLength(500)
                                    ->helperText('يُستخدم في قائمة الخدمات وكملخص افتراضي للبطاقة.'),
                                Forms\Components\Textarea::make('card_summary_ar')
                                    ->label('ملخص البطاقة الموسّعة')
                                    ->rows(3)
                                    ->maxLength(500)
                                    ->extraInputAttributes(['dir' => 'rtl'])
                                    ->helperText('اتركه فارغًا لاستخدام وصف الخدمة بالعربية.'),
                                Forms\Components\TextInput::make('question_ar')
                                    ->label('سؤال صفحة الخدمات')
                                    ->maxLength(120)
                                    ->extraInputAttributes(['dir' => 'rtl'])
                                    ->helperText('سؤال قصير يظهر بجانب الخدمة في صفحة الخدمات، مثل: "هل يتيح المبنى إخلاءً آمنًا؟"'),
                                Forms\Components\Repeater::make('card_bullets_ar')
                                    ->label('نقاط البطاقة الموسّعة')
                                    ->simple(Forms\Components\TextInput::make('point')
                                        ->required()
                                        ->maxLength(255)
                                        ->extraInputAttributes(['dir' => 'rtl']))
                                    ->defaultItems(0)
                                    ->addActionLabel('إضافة نقطة'),
                                Forms\Components\RichEditor::make('details_ar')
                                    ->label('Details (Arabic)')
                                    ->required()
                                    ->columnSpanFull()
                                    ->helperText('Full details displayed on service page'),
                            ]),

                        // Images & Settings Tab
                        Forms\Components\Tabs\Tab::make('Images & Settings')
                            ->schema([
                                self::serviceImage('icon', 'Service Icon', 'services/icons'),
                                self::serviceImage('background_image', 'Background Image', 'services/backgrounds'),
                                self::serviceImage('showcase_image', 'Homepage Showcase Image', 'services/showcase')
                                    ->description('Shown beside this service in the homepage "Our Services" scroll section. An architectural drawing on a white background (landscape, about 1600×1100) works best. If empty, the background image is used.'),
                                Forms\Components\Toggle::make('is_active')
                                    ->label('Active')
                                    ->default(true)
                                    ->required()
                                    ->helperText('Only active services will be displayed'),
                                Forms\Components\TextInput::make('sort_order')
                                    ->label('Sort Order')
                                    ->numeric()
                                    ->default(0)
                                    ->helperText('Lower numbers appear first'),
                            ]),

                        // SEO Tab
                        Forms\Components\Tabs\Tab::make('SEO')
                            ->icon('heroicon-o-magnifying-glass')
                            ->schema([
                                Forms\Components\Section::make('SEO - English')
                                    ->description('Leave blank to auto-generate from service title and description.')
                                    ->collapsible()
                                    ->schema([
                                        Forms\Components\TextInput::make('meta_title_en')
                                            ->label('Meta Title (English)')
                                            ->maxLength(70)
                                            ->helperText('Recommended: 50-60 characters.')
                                            ->placeholder('e.g. Architectural Design Services | AlMnaber'),
                                        Forms\Components\Textarea::make('meta_description_en')
                                            ->label('Meta Description (English)')
                                            ->rows(3)
                                            ->maxLength(160)
                                            ->helperText('Recommended: 120-160 characters.'),
                                        Forms\Components\TagsInput::make('meta_keywords_en')
                                            ->label('Keywords (English)')
                                            ->placeholder('Type a keyword and press Enter'),
                                        Forms\Components\TextInput::make('slug_en')
                                            ->label('URL Slug (English)')
                                            ->maxLength(255)
                                            ->placeholder('architectural-design'),
                                    ]),
                                Forms\Components\Section::make('SEO - Arabic')
                                    ->collapsible()
                                    ->collapsed()
                                    ->schema([
                                        Forms\Components\TextInput::make('meta_title_ar')
                                            ->label('Meta Title (Arabic)')
                                            ->maxLength(70),
                                        Forms\Components\Textarea::make('meta_description_ar')
                                            ->label('Meta Description (Arabic)')
                                            ->rows(3)
                                            ->maxLength(160),
                                        Forms\Components\TagsInput::make('meta_keywords_ar')
                                            ->label('Keywords (Arabic)')
                                            ->placeholder('Type a keyword and press Enter'),
                                        Forms\Components\TextInput::make('slug_ar')
                                            ->label('URL Slug (Arabic)')
                                            ->maxLength(255),
                                    ]),
                            ]),
                    ])
                    ->columnSpanFull(),
            ]);
    }

    private static function serviceImage(string $field, string $label, string $directory): Forms\Components\Section
    {
        $hasImage = fn (?Service $record): bool => filled($record?->{$field});
        $removeField = 'remove_' . $field;

        return Forms\Components\Section::make($label)
            ->compact()
            ->schema([
                Forms\Components\Placeholder::make('current_' . $field)
                    ->label('Current image')
                    ->visible($hasImage)
                    ->content(function (?Service $record) use ($field, $label): ?HtmlString {
                        $file = $record?->{$field};
                        if (blank($file)) {
                            return null;
                        }

                        $url = preg_match('#^https?://#i', $file)
                            ? $file
                            : '/storage/' . preg_replace('#^(?:storage/)+#i', '', ltrim($file, '/'));

                        return new HtmlString('<img src="' . e($url) . '" alt="' . e($label)
                            . '" width="240" height="120" style="max-width:100%;height:120px;object-fit:contain;object-position:left">');
                    }),
                Forms\Components\FileUpload::make($field)
                    ->label(fn (?Service $record): string => $hasImage($record) ? 'Upload replacement' : 'Upload image')
                    ->image()
                    ->disk('public')
                    ->directory($directory)
                    ->imageEditor()
                    ->dehydrated(fn (Forms\Components\FileUpload $component, Get $get): bool =>
                        filled($component->getState()) || (bool) $get($removeField)),
                Forms\Components\Checkbox::make($removeField)
                    ->label('Remove current image on save')
                    ->visible($hasImage)
                    ->dehydrated(false),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('icon')
                    ->label('Icon')
                    ->disk('public')
                    ->square(),
                Tables\Columns\TextColumn::make('title_en')
                    ->label('Title (EN)')
                    ->searchable()
                    ->sortable()
                    ->limit(40),
                Tables\Columns\TextColumn::make('description_en')
                    ->label('Description')
                    ->limit(60)
                    ->wrap(),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean()
                    ->sortable(),
                Tables\Columns\TextColumn::make('sort_order')
                    ->label('Order')
                    ->sortable(),
            ])
            ->filters([
                Tables\Filters\TernaryFilter::make('is_active')
                    ->label('Active'),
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
            ->defaultSort('sort_order', 'asc')
            ->reorderable('sort_order');
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListServices::route('/'),
            'create' => Pages\CreateService::route('/create'),
            'edit' => Pages\EditService::route('/{record}/edit'),
        ];
    }
}
