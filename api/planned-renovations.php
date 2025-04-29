<?php
header('Content-Type: text/html; charset=utf-8');
$renovations = [
    ["title" => "Lobby Renovation", "date" => "15-05-2025", "details" => "Renovating the lobby area to include new seating and lighting."],
    ["title" => "Roof Repair", "date" => "01-06-2025", "details" => "Repairing the roof to fix leaks and improve insulation."],
    ["title" => "Elevator Upgrade", "date" => "20-07-2025", "details" => "Upgrading the elevator system for better efficiency and safety."]
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Planned Renovations - Strata</title>
    <style>
        /* Minimal required styles */
        body { background-color: rgb(249 250 251); min-height: 100vh; margin: 0; font-family: system-ui, -apple-system, sans-serif; }
        header { background-color: rgb(37 99 235); color: white; padding: 1rem; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }
        .back-link { color: white; text-decoration: none; display: flex; align-items: center; }
        .back-link:hover { color: rgb(229 231 235); }
        main { padding: 2rem 1rem; }
        h1 { font-size: 1.875rem; font-weight: bold; color: rgb(31 41 55); margin-bottom: 1.5rem; }
        .grid { display: grid; gap: 1.5rem; }
        .card { background: white; padding: 1.5rem; border-radius: 0.5rem; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        h2 { font-size: 1.5rem; font-weight: 600; color: rgb(31 41 55); margin: 0 0 1rem; }
        .text-gray { color: rgb(75 85 99); }
    </style>
</head>
<body>
    <header>
        <div class="container">
            <a href="/dashboard" class="back-link">← Back to Dashboard</a>
        </div>
    </header>

    <main class="container">
        <h1>Planned Renovations</h1>
        <div class="grid">
            <?php foreach ($renovations as $renovation): ?>
                <div class="card">
                    <h2><?php echo htmlspecialchars($renovation['title']); ?></h2>
                    <div>
                        <p class="text-gray">
                            <strong>Date:</strong> <?php echo htmlspecialchars($renovation['date']); ?>
                        </p>
                        <p class="text-gray"><?php echo htmlspecialchars($renovation['details']); ?></p>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </main>
</body>
</html>