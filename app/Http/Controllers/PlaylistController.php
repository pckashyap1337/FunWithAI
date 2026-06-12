<?php

namespace App\Http\Controllers;

use App\Services\YouTubeService;
use Inertia\Inertia;
use Inertia\Response;

class PlaylistController extends Controller
{
    public function show(string $playlistId, YouTubeService $youTube): Response
    {
        $data = $youTube->playlistData($playlistId);

        abort_if(! $data, 404);

        return Inertia::render('PlaylistDetail', $data);
    }
}
