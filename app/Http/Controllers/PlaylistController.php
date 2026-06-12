<?php

namespace App\Http\Controllers;

use App\Services\YouTubeService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PlaylistController extends Controller
{
    public function show(string $playlistId, Request $request, YouTubeService $youTube): Response
    {
        $data = $youTube->playlistData($playlistId, $request->string('pageToken')->toString());

        abort_if(! $data, 404);

        return Inertia::render('PlaylistDetail', $data);
    }
}
