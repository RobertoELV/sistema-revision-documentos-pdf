@extends('adminlte::page')

@section('title', 'Cargar documento')

@section('content_header')
    <h1>Cargar documento PDF</h1>
@endsection

@section('content')
<div class="card card-primary">
    <div class="card-body">

        @if ($errors->any())
            <div class="alert alert-danger">
                <ul class="mb-0">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('documentos.store') }}" method="POST" enctype="multipart/form-data">
            @csrf

            <div class="form-group">
                <label>Nombre o descripcion del documento</label>
                <input type="text" name="nombre" class="form-control" required maxlength="255">
            </div>

            <div class="form-group">
                <label>Archivo PDF</label>
                <div class="custom-file">
                    <input type="file" name="documento" class="custom-file-input" id="documento" accept="application/pdf" required>
                    <label class="custom-file-label" for="documento">Seleccionar archivo</label>
                </div>
                <small class="form-text text-muted">Solo se aceptan archivos PDF, tamanio maximo 10 MB.</small>
            </div>

            <button type="submit" class="btn btn-primary">Cargar y revisar</button>
        </form>

    </div>
</div>
@endsection

@section('js')
<script>
document.getElementById('documento').addEventListener('change', function (e) {
    var nombre = e.target.files[0] ? e.target.files[0].name : 'Seleccionar archivo';
    e.target.nextElementSibling.innerText = nombre;
});
</script>
@endsection
