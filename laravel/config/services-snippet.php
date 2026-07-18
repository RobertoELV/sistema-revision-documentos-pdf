<?php

// Agregar esta entrada dentro del arreglo que retorna config/services.php

'node_api' => [
    'url' => env('NODE_API_URL', 'http://127.0.0.1:4000'),
],
