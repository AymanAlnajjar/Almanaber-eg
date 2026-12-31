<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The About page sorts people into the Head and CEO panel, technical
     * managers and team leads. Photos become optional: the page shows a plain
     * figure for anyone without one.
     */
    public function up(): void
    {
        Schema::table('team_members', function (Blueprint $table) {
            $table->string('team_group')->nullable()->after('position_ar');
            $table->string('image')->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('team_members')->whereNull('image')->update(['image' => '']);

        Schema::table('team_members', function (Blueprint $table) {
            $table->dropColumn('team_group');
            $table->string('image')->nullable(false)->change();
        });
    }
};
