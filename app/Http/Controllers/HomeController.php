<?php

namespace App\Http\Controllers;

use App\Services\YouTubeService;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(YouTubeService $youTube): Response
    {
        return Inertia::render('Welcome', $youTube->homepageData());
    }
}
