<?php

use App\Http\Controllers\DocumentoPdfController;
use Illuminate\Support\Facades\Route;

Route::prefix('documentos')->name('documentos.')->group(function () {
    Route::get('/', [DocumentoPdfController::class, 'index'])->name('index');
    Route::get('/datos', [DocumentoPdfController::class, 'datos'])->name('datos');
    Route::get('/nuevo', [DocumentoPdfController::class, 'create'])->name('create');
    Route::post('/', [DocumentoPdfController::class, 'store'])->name('store');
    Route::get('/{id}', [DocumentoPdfController::class, 'show'])->name('show');
});
