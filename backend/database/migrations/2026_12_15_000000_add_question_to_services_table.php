<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            // Short client question shown beside the collapsed service row on
            // the /services page (e.g. "Can the building be evacuated safely?").
            $table->string('question_en')->nullable()->after('card_summary_en');
            $table->string('question_ar')->nullable()->after('card_summary_ar');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['question_en', 'question_ar']);
        });
    }
};
