<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('DOCUMENTOS_PDF', function (Blueprint $table) {
            $table->id('COD_DOCUMENTO');
            $table->string('NOM_DOCUMENTO', 255);
            $table->string('NOM_ARCHIVO', 255);
            $table->string('RUT_ARCHIVO', 500);
            $table->string('TIP_DOCUMENTO', 100)->nullable();
            $table->unsignedBigInteger('TAM_ARCHIVO');
            $table->longText('TEX_EXTRAIDO')->nullable();
            $table->longText('RES_REVISION')->nullable();
            $table->longText('OBS_REVISION')->nullable();
            $table->longText('REC_REVISION')->nullable();
            $table->string('MOD_IA', 255)->nullable();
            $table->string('EST_DOCUMENTO', 30)->default('PENDIENTE');
            $table->text('MEN_ERROR')->nullable();
            $table->string('USR_ADD', 255);
            $table->dateTime('DAT_ADD');
            $table->dateTime('DAT_REVISION')->nullable();

            $table->index('EST_DOCUMENTO');
            $table->index('DAT_ADD');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('DOCUMENTOS_PDF');
    }
};
