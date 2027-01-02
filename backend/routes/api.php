<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampusAgendaController;
use App\Http\Controllers\Api\CourseScheduleController;
use App\Http\Controllers\Api\ExternalAgendaController;
use App\Http\Controllers\Api\SavingsAccountController;
use App\Http\Controllers\Api\SavingsTransactionController;
use App\Http\Controllers\Api\TaskController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
*/

// Register
Route::post('/register', [AuthController::class, 'register']);

// Login
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| PROTECTED API ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // Informasi user yang sedang login
    Route::get('/user', function (Request $request) {
        return response()->json($request->user());
    });

    // Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN JADWAL KULIAH
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'course-schedules',
        CourseScheduleController::class
    );

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN TUGAS
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'tasks',
        TaskController::class
    );

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN AGENDA KAMPUS
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'campus-agendas',
        CampusAgendaController::class
    );

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN AGENDA EKSTERNAL
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'external-agendas',
        ExternalAgendaController::class
    );

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN REKENING TABUNGAN
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/savings-account',
        [SavingsAccountController::class, 'index']
    );

    Route::post(
        '/savings-account',
        [SavingsAccountController::class, 'store']
    );

    Route::delete(
        '/savings-account',
        [SavingsAccountController::class, 'destroy']
    );

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN QRIS
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/savings-account/qris',
        [SavingsAccountController::class, 'uploadQris']
    );

    Route::delete(
        '/savings-account/qris',
        [SavingsAccountController::class, 'deleteQris']
    );

    /*
    |--------------------------------------------------------------------------
    | MANAJEMEN TRANSAKSI TABUNGAN
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'savings-transactions',
        SavingsTransactionController::class
    );

    Route::get(
        '/savings-transactions/{id}/bukti-transfer',
        [SavingsTransactionController::class, 'proof']
    );

});
