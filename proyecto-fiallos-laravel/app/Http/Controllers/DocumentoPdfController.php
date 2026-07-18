<?php

namespace App\Http\Controllers;

use App\Models\DocumentoPdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DocumentoPdfController extends Controller
{
    public function index()
    {
        return view('documentos.index');
    }

    public function datos(Request $request)
    {
        $documentos = DocumentoPdf::orderByDesc('DAT_ADD')->get();
        return response()->json(['data' => $documentos]);
    }

    public function create()
    {
        return view('documentos.upload');
    }

    public function store(Request $request)
    {
        set_time_limit(120);

        $request->validate([
            'documento' => ['required', 'file', 'mimes:pdf', 'max:10240'],
            'nombre' => ['required', 'string', 'max:255'],
        ]);

        $archivo = $request->file('documento');
        $nombreInterno = Str::uuid()->toString() . '.pdf';
        $rutaRelativa = $archivo->storeAs('documentos', $nombreInterno, 'local');
        $rutaAbsoluta = str_replace('\\', '/', Storage::path($rutaRelativa));

        $codDocumento = null;

        try {
            DB::select('CALL sp_registrar_documento(?, ?, ?, ?, ?, @cod_documento)', [
                $request->input('nombre'),
                $nombreInterno,
                $rutaAbsoluta,
                $archivo->getSize(),
                'enrique',
            ]);

            $codDocumento = DB::select('SELECT @cod_documento AS cod_documento')[0]->cod_documento;
        } catch (\Throwable $e) {
            return back()->withErrors(['documento' => 'No se pudo registrar el documento: ' . $e->getMessage()]);
        }

        try {
            $respuesta = Http::timeout(200)->connectTimeout(10)->post(config('services.node_api.url') . '/api/documentos/revisar', [
                'cod_documento' => $codDocumento,
                'ruta_archivo' => $rutaAbsoluta,
                'nom_documento' => $request->input('nombre'),
            ]);

            if (!$respuesta->successful()) {
                return redirect()
                    ->route('documentos.show', $codDocumento)
                    ->with('aviso', 'El documento se cargo, pero la revision automatica fallo. Revise el estado.');
            }
        } catch (\Throwable $e) {
            return redirect()
                ->route('documentos.show', $codDocumento)
                ->with('aviso', 'El documento se cargo, pero no se pudo contactar al servicio de revision.');
        }

        return redirect()
            ->route('documentos.show', $codDocumento)
            ->with('exito', 'Documento cargado y revisado correctamente.');
    }

    public function show(int $id)
    {
        $documento = DocumentoPdf::findOrFail($id);

        $resultado = json_decode($documento->RES_REVISION ?? '{}', true);
        $observaciones = json_decode($documento->OBS_REVISION ?? '[]', true);
        $recomendaciones = json_decode($documento->REC_REVISION ?? '[]', true);

        return view('documentos.show', [
            'documento' => $documento,
            'resultado' => $resultado,
            'observaciones' => $observaciones ?: [],
            'recomendaciones' => $recomendaciones ?: [],
        ]);
    }
}