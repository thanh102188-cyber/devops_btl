<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


//test connection to the API
Route::get('/test', function () {
    return response()->json([
        'success' => true,
        'message' => 'Test successful',
        'data' => [
            'service' => 'DevOps Backend API',
            'time' => now()->toDateTimeString()
        ]
    ]);
});
