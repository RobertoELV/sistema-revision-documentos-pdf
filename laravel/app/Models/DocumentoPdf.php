<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocumentoPdf extends Model
{
    protected $table = 'DOCUMENTOS_PDF';
    protected $primaryKey = 'COD_DOCUMENTO';
    public $timestamps = false;
    protected $guarded = [];

    public function badgeEstado(): string
    {
        return match ($this->EST_DOCUMENTO) {
            'PENDIENTE' => 'warning',
            'PROCESANDO' => 'info',
            'REVISADO' => 'success',
            'ERROR' => 'danger',
            default => 'secondary',
        };
    }
}
