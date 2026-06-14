<?php

namespace App\Http\Controllers;

use App\Services\YouTubeService;
use Inertia\Inertia;
use Inertia\Response;

class MuniyaAurKaluController extends Controller
{
    public function __invoke(YouTubeService $youTube): Response
    {
        return Inertia::render('MuniyaAurKalu', $youTube->muniyaAurKaluData());
    }
}
