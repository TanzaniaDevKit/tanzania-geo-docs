<?php

// Shared by the Laravel examples: starts a minimal Laravel application with the
// package installed, using Orchestra Testbench from the Laravel package's own
// development dependencies. Not shown on the site.

declare(strict_types=1);

require getenv('TANZANIA_GEO_LARAVEL_AUTOLOAD') ?: __DIR__ . '/../../../tanzania-geo-laravel/vendor/autoload.php';

$app = Orchestra\Testbench\Foundation\Application::create(options: ['extra' => [
    'providers' => [TanzaniaDevKit\LaravelGeo\GeoServiceProvider::class],
    'aliases' => ['Geo' => TanzaniaDevKit\LaravelGeo\Facades\Geo::class],
]]);
// In an installed application Laravel's package discovery registers the `Geo`
// alias from the package's composer.json. Testbench does not, so do it here.
Illuminate\Foundation\AliasLoader::getInstance()->alias('Geo', TanzaniaDevKit\LaravelGeo\Facades\Geo::class);

// Compiled Blade templates go to a temporary folder, not into the SDK checkout.
$compiled = sys_get_temp_dir() . '/tanzania-geo-docs-views';
is_dir($compiled) || mkdir($compiled, 0o700, true);
$app['config']->set('view.compiled', $compiled);

$app['config']->set('database.default', 'sqlite');
$app['config']->set('database.connections.sqlite', [
    'driver' => 'sqlite', 'database' => ':memory:', 'prefix' => '', 'foreign_key_constraints' => true,
]);

function same(mixed $actual, mixed $expected): void
{
    if ($actual !== $expected) {
        $where = debug_backtrace(DEBUG_BACKTRACE_IGNORE_ARGS, 1)[0];
        fwrite(STDERR, sprintf(
            "%s:%d\n  expected %s\n  received %s\n",
            $where['file'],
            $where['line'],
            json_encode($expected, JSON_UNESCAPED_UNICODE),
            json_encode($actual, JSON_UNESCAPED_UNICODE),
        ));
        exit(1);
    }
}

/** @param list<object> $locations */
function names(array $locations): array
{
    return array_map(static fn (object $location): string => $location->name, $locations);
}

/** Sends a request through the application's HTTP kernel and returns the response. */
function request(string $method, string $uri, array $data = []): Symfony\Component\HttpFoundation\Response
{
    global $app;
    $request = Illuminate\Http\Request::create($uri, $method, $data, server: ['HTTP_ACCEPT' => 'application/json']);

    return $app->make(Illuminate\Contracts\Http\Kernel::class)->handle($request);
}

return $app;
