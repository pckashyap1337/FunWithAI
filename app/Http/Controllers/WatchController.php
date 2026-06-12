<?php

namespace App\Http\Controllers;

use App\Services\YouTubeService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WatchController extends Controller
{
    public function show(string $videoId, Request $request, YouTubeService $youTube): Response
    {
        $data = $youTube->watchData(
            $videoId,
            $request->string('playlist')->toString() ?: null,
            $request->string('source')->toString() ?: null,
        );

        abort_if(! $data, 404);

        return Inertia::render('Watch', $data);
    }
}
