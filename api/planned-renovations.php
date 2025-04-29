<?php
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
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body class="min-h-screen bg-gray-50">
    <header class="bg-blue-600 text-white p-4">
        <div class="container mx-auto">
            <a href="javascript:history.back()" class="text-white hover:text-gray-200">
                <i class="fas fa-arrow-left mr-2"></i> Back to Dashboard
            </a>
        </div>
    </header>

    <main class="container mx-auto p-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-6">Planned Renovations</h1>
        
        <div class="grid gap-6">
            <?php foreach ($renovations as $renovation): ?>
                <div class="bg-white p-6 rounded-lg shadow-sm">
                    <h2 class="text-2xl font-semibold text-gray-800 mb-4"><?php echo $renovation['title']; ?></h2>
                    <div class="space-y-2">
                        <p class="text-gray-600">
                            <span class="font-semibold">Date:</span> <?php echo $renovation['date']; ?>
                        </p>
                        <p class="text-gray-600"><?php echo $renovation['details']; ?></p>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </main>
</body>
</html>