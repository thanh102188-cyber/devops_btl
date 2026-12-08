<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class VerifyJwt
{
    public function handle(Request $request, Closure $next): Response
    {
        $authorization = $request->header('Authorization');

        if (! $authorization || ! str_starts_with($authorization, 'Bearer ')) {
            return response()->json(['message' => 'Missing bearer token'], 401);
        }

        try {
            $token = substr($authorization, 7);
            $payload = JWT::decode(
                $token,
                new Key((string) config('app.jwt_secret'), 'HS256'),
            );

            $request->attributes->set('jwt_payload', (array) $payload);

            return $next($request);
        } catch (Throwable) {
            return response()->json(['message' => 'Invalid or expired token'], 401);
        }
    }
}
