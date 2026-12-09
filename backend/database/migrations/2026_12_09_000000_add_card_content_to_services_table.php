<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->text('card_summary_en')->nullable();
            $table->text('card_summary_ar')->nullable();
            $table->json('card_bullets_en')->nullable();
            $table->json('card_bullets_ar')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn([
                'card_summary_en',
                'card_summary_ar',
                'card_bullets_en',
                'card_bullets_ar',
            ]);
        });
    }
};
