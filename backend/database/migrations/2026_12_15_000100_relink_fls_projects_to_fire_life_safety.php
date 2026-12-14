<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Projects were tagged with the old Fire & Life Safety slug "fls", but the
     * service's slug is now "fire-life-safety", so those projects no longer
     * showed under the service. Rewrite the tag in place (no other tags touched).
     * Only runs when a service with the new slug exists.
     */
    public function up(): void
    {
        $this->rename('fls', 'fire-life-safety');
    }

    public function down(): void
    {
        $this->rename('fire-life-safety', 'fls');
    }

    private function rename(string $from, string $to): void
    {
        if (!DB::table('services')->where('slug_en', 'fire-life-safety')->exists()) {
            return;
        }

        DB::table('projects')->orderBy('id')->each(function ($project) use ($from, $to) {
            $services = json_decode($project->services ?? 'null', true);
            $changes = [];

            if (is_array($services) && in_array($from, $services, true)) {
                $mapped = array_map(fn ($s) => $s === $from ? $to : $s, $services);
                $changes['services'] = json_encode(array_values(array_unique($mapped)));
            }
            if ($project->service === $from) {
                $changes['service'] = $to;
            }
            if ($changes) {
                DB::table('projects')->where('id', $project->id)->update($changes);
            }
        });
    }
};
