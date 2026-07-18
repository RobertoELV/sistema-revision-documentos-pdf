@extends('adminlte::page')

@section('title', 'Documentos PDF')

@section('content_header')
    <h1>Documentos cargados</h1>
    <a href="{{ route('documentos.create') }}" class="btn btn-success btn-sm">Cargar nuevo documento</a>
@endsection

@section('content')
<div class="card">
    <div class="card-body">
        <table id="tabla-documentos" class="table table-striped table-bordered" style="width:100%">
            <thead>
                <tr>
                    <th>Codigo</th>
                    <th>Nombre</th>
                    <th>Tipo detectado</th>
                    <th>Fecha de carga</th>
                    <th>Estado</th>
                    <th>Modelo IA</th>
                    <th>Usuario</th>
                    <th>Accion</th>
                </tr>
            </thead>
        </table>
    </div>
</div>
@endsection

@section('css')
<link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/dataTables.bootstrap4.min.css">
@endsection

@section('js')
<script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.6/js/dataTables.bootstrap4.min.js"></script>
<script>
$(function () {
    $('#tabla-documentos').DataTable({
        processing: true,
        ajax: {
            url: '{{ route("documentos.datos") }}',
            dataSrc: 'data'
        },
        order: [[3, 'desc']],
        columns: [
            { data: 'COD_DOCUMENTO' },
            { data: 'NOM_DOCUMENTO' },
            { data: 'TIP_DOCUMENTO', defaultContent: '-' },
            { data: 'DAT_ADD' },
            {
                data: 'EST_DOCUMENTO',
                render: function (estado) {
                    var clases = { PENDIENTE: 'warning', PROCESANDO: 'info', REVISADO: 'success', ERROR: 'danger' };
                    var clase = clases[estado] || 'secondary';
                    return '<span class="badge badge-' + clase + '">' + estado + '</span>';
                }
            },
            { data: 'MOD_IA', defaultContent: '-' },
            { data: 'USR_ADD' },
            {
                data: 'COD_DOCUMENTO',
                orderable: false,
                render: function (id) {
                    return '<a href="/documentos/' + id + '" class="btn btn-info btn-xs">Ver revision</a>';
                }
            }
        ]
    });
});
</script>
@endsection
