<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->boolean('is_interested')->default(false)->index();
            $table->timestamp('pushed_to_interested_at')->nullable();
            $table->unsignedBigInteger('pushed_to_interested_by')->nullable()->index();
            $table->boolean('pushed_to_admin')->default(false)->index();
            $table->timestamp('pushed_to_admin_at')->nullable();
            $table->unsignedBigInteger('pushed_to_admin_by')->nullable()->index();
            $table->text('admin_remark')->nullable();
        });

        Schema::table('lead_groups', function (Blueprint $table) {
            $table->boolean('is_interested')->default(false)->index();
            $table->boolean('pushed_to_admin')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn([
                'is_interested',
                'pushed_to_interested_at',
                'pushed_to_interested_by',
                'pushed_to_admin',
                'pushed_to_admin_at',
                'pushed_to_admin_by',
                'admin_remark',
            ]);
        });

        Schema::table('lead_groups', function (Blueprint $table) {
            $table->dropColumn(['is_interested', 'pushed_to_admin']);
        });
    }
};
