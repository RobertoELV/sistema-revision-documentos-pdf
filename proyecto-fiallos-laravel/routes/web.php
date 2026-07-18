<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

use App\Http\Controllers\DocumentoPdfController;

Route::prefix('documentos')->name('documentos.')->group(function () {
    Route::get('/', [DocumentoPdfController::class, 'index'])->name('index');
    Route::get('/datos', [DocumentoPdfController::class, 'datos'])->name('datos');
    Route::get('/nuevo', [DocumentoPdfController::class, 'create'])->name('create');
    Route::post('/', [DocumentoPdfController::class, 'store'])->name('store');
    Route::get('/{id}', [DocumentoPdfController::class, 'show'])->name('show');
});

Route::get('/prueba-tiempo', function () {
    return response()->json([
        'max_execution_time' => ini_get('max_execution_time'),
        'archivo_ini_cargado' => php_ini_loaded_file(),
    ]);
});
