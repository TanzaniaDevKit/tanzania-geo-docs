<?php

// Shared by the PHP examples: finds the SDK and provides the check that keeps
// the comments in the examples true. Not shown on the site.

declare(strict_types=1);

require getenv('TANZANIA_GEO_AUTOLOAD') ?: __DIR__ . '/../../../tanzania-geo-php/vendor/autoload.php';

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
