<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            // Image shown beside the service in the homepage scroll section
            // (an architectural drawing works best). Falls back to background_image.
            $table->string('showcase_image')->nullable()->after('background_image');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('showcase_image');
        });
    }
};
