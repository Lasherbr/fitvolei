<?php
// Endpoint usado pelos probes de liveness/readiness do OpenShift.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode([
    'status' => 'ok',
    'app'    => 'fitvolei-site',
    'php'    => PHP_VERSION,
    'time'   => gmdate('c'),
]), "\n";
