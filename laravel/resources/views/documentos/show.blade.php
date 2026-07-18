@extends('adminlte::page')

@section('title', 'Revision del documento')

@section('content_header')
    <h1>Revision del documento #{{ $documento->COD_DOCUMENTO }}</h1>
@endsection

@section('content')

@if (session('exito'))
    <div class="alert alert-success">{{ session('exito') }}</div>
@endif

@if (session('aviso'))
    <div class="alert alert-warning">{{ session('aviso') }}</div>
@endif

<div class="card">
    <div class="card-header">
        <h3 class="card-title">Informacion del documento</h3>
        <span class="badge badge-{{ $documento->badgeEstado() }} float-right">{{ $documento->EST_DOCUMENTO }}</span>
    </div>
    <div class="card-body">
        <p><strong>Nombre:</strong> {{ $documento->NOM_DOCUMENTO }}</p>
        <p><strong>Tipo detectado:</strong> {{ $documento->TIP_DOCUMENTO ?? 'No disponible' }}</p>
        <p><strong>Modelo utilizado:</strong> {{ $documento->MOD_IA ?? 'No disponible' }}</p>
        <p><strong>Fecha de carga:</strong> {{ $documento->DAT_ADD }}</p>
        <p><strong>Fecha de revision:</strong> {{ $documento->DAT_REVISION ?? 'Pendiente' }}</p>

        @if ($documento->MEN_ERROR)
            <div class="alert alert-danger">{{ $documento->MEN_ERROR }}</div>
        @endif
    </div>
</div>

@if ($documento->EST_DOCUMENTO === 'REVISADO')
<div class="card card-success">
    <div class="card-header"><h3 class="card-title">Resumen</h3></div>
    <div class="card-body">
        <p>{{ $resultado['resumen'] ?? 'Sin resumen disponible' }}</p>

        <h5>Datos relevantes</h5>
        <ul>
            @forelse ($resultado['datos_relevantes'] ?? [] as $dato)
                <li>{{ $dato }}</li>
            @empty
                <li>Sin datos relevantes registrados</li>
            @endforelse
        </ul>

        <h5>Observaciones</h5>
        <ul>
            @forelse ($observaciones as $observacion)
                <li>{{ $observacion }}</li>
            @empty
                <li>Sin observaciones</li>
            @endforelse
        </ul>

        <h5>Inconsistencias</h5>
        <ul>
            @forelse ($resultado['inconsistencias'] ?? [] as $inconsistencia)
                <li>{{ $inconsistencia }}</li>
            @empty
                <li>No se detectaron inconsistencias</li>
            @endforelse
        </ul>

        <h5>Recomendaciones</h5>
        <ul>
            @forelse ($recomendaciones as $recomendacion)
                <li>{{ $recomendacion }}</li>
            @empty
                <li>Sin recomendaciones</li>
            @endforelse
        </ul>
    </div>
</div>
@endif

<a href="{{ route('documentos.index') }}" class="btn btn-secondary">Volver al listado</a>

@endsection
