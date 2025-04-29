
<?php
$renovations = [
    ["title" => "Lobby Renovation", "date" => "2025-05-15", "details" => "Renovating the lobby area to include new seating and lighting."],
    ["title" => "Roof Repair", "date" => "2025-06-01", "details" => "Repairing the roof to fix leaks and improve insulation."],
    ["title" => "Elevator Upgrade", "date" => "2025-07-20", "details" => "Upgrading the elevator system for better efficiency and safety."]
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Planned Renovations</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 {; }
        li { background: #f9f9f9; margin: 10px 0; padding: 10px; border: 1px solid #ddd; }
        h2 { margin: 0 0 10px; }
    </style>
</head>
<body>
    <h1>Planned Renovations</h1>
    <ul>
        <?php foreach ($renovations as $renovation): ?>
            <li>
                <h2><?php echo $renovation['title']; ?></h2>
                <p><strong>Date:</strong> <?php echo $renovation['date']; ?></p>
                <p><?php echo $renovation['details']; ?></p>
            </li>
        <?php endforeach; ?>
    </ul>
</body>
</html>
