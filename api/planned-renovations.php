<?php
header('Content-Type: text/html; charset=utf-8');

require_once __DIR__ . '/renovations/logic.php';

$today = renovationToday();
$projects = renovationLoadProjects($today);
$summary = renovationCalculatePortfolioSummary($projects);
$health = renovationCalculatePortfolioHealth($projects, $summary);
$portfolioStatus = renovationDeterminePortfolioStatus($summary, $health);
$upcomingMilestones = renovationGetUpcomingMilestones($projects, $today);
$riskAnalysis = renovationGetRiskAnalysis($projects);
$activeProjectCount = renovationCountActiveProjects($projects);
$reportingDate = renovationFormatDate($today);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Renovation Command Centre - Strata</title>
    <style>
        :root {
            --navy-900: #0f172a;
            --navy-800: #1e293b;
            --navy-700: #334155;
            --slate-600: #475569;
            --slate-500: #64748b;
            --slate-400: #94a3b8;
            --slate-200: #e2e8f0;
            --slate-100: #f1f5f9;
            --slate-50: #f8fafc;
            --white: #ffffff;
            --accent: #2563eb;
            --accent-light: #dbeafe;
            --success: #059669;
            --success-bg: #ecfdf5;
            --warning: #d97706;
            --warning-bg: #fffbeb;
            --danger: #dc2626;
            --danger-bg: #fef2f2;
            --border: #e2e8f0;
            --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
            --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
            --radius: 8px;
            --radius-lg: 12px;
        }

        *, *::before, *::after { box-sizing: border-box; }

        body {
            margin: 0;
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            background: var(--slate-50);
            color: var(--navy-800);
            line-height: 1.5;
            min-height: 100vh;
            -webkit-font-smoothing: antialiased;
        }

        /* Top navigation */
        .top-nav {
            background: var(--navy-900);
            border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .top-nav .container {
            display: flex;
            align-items: center;
            padding: 0.875rem 1.5rem;
        }
        .back-link {
            color: var(--slate-400);
            text-decoration: none;
            font-size: 0.875rem;
            font-weight: 500;
            display: inline-flex;
            align-items: center;
            gap: 0.375rem;
            transition: color 0.15s;
        }
        .back-link:hover { color: var(--white); }
        .back-link svg { width: 16px; height: 16px; }

        .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 1.5rem;
        }

        main { padding: 2rem 0 3rem; }

        /* Page header */
        .page-header {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            align-items: flex-start;
            gap: 1.5rem;
            margin-bottom: 2rem;
            padding-bottom: 1.75rem;
            border-bottom: 1px solid var(--border);
        }
        .page-header h1 {
            margin: 0 0 0.375rem;
            font-size: 1.75rem;
            font-weight: 700;
            color: var(--navy-900);
            letter-spacing: -0.025em;
        }
        .page-header .subtitle {
            margin: 0;
            color: var(--slate-500);
            font-size: 0.9375rem;
            max-width: 540px;
        }
        .header-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            align-items: stretch;
        }
        .meta-card {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            padding: 0.75rem 1.125rem;
            min-width: 130px;
            box-shadow: var(--shadow-sm);
        }
        .meta-card .label {
            font-size: 0.6875rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--slate-500);
            margin-bottom: 0.25rem;
        }
        .meta-card .value {
            font-size: 1.125rem;
            font-weight: 700;
            color: var(--navy-900);
        }
        .portfolio-status {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.9375rem;
            font-weight: 600;
        }
        .portfolio-status::before {
            content: '';
            width: 8px;
            height: 8px;
            border-radius: 50%;
        }
        .status-on-track { color: var(--success); }
        .status-on-track::before { background: var(--success); }
        .status-attention { color: var(--warning); }
        .status-attention::before { background: var(--warning); }
        .status-at-risk { color: var(--danger); }
        .status-at-risk::before { background: var(--danger); }

        /* Section */
        .section {
            margin-bottom: 2rem;
        }
        .section-header {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            margin-bottom: 1rem;
        }
        .section-title {
            margin: 0;
            font-size: 1rem;
            font-weight: 700;
            color: var(--navy-900);
            letter-spacing: -0.01em;
        }
        .section-desc {
            margin: 0;
            font-size: 0.8125rem;
            color: var(--slate-500);
        }

        /* Cards grid */
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 1rem;
        }
        .metric-card {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            padding: 1.125rem 1.25rem;
            box-shadow: var(--shadow-sm);
            transition: box-shadow 0.15s, border-color 0.15s;
        }
        .metric-card:hover {
            box-shadow: var(--shadow-md);
            border-color: var(--slate-200);
        }
        .metric-card .metric-label {
            font-size: 0.75rem;
            font-weight: 600;
            color: var(--slate-500);
            text-transform: uppercase;
            letter-spacing: 0.04em;
            margin-bottom: 0.375rem;
        }
        .metric-card .metric-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--navy-900);
            letter-spacing: -0.02em;
        }
        .metric-card .metric-sub {
            font-size: 0.75rem;
            color: var(--slate-400);
            margin-top: 0.25rem;
        }
        .metric-card.highlight-attention .metric-value { color: var(--danger); }

        /* Health panel */
        .health-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 1rem;
        }
        .health-item {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            padding: 1.125rem 1.25rem;
            box-shadow: var(--shadow-sm);
        }
        .health-item-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.625rem;
        }
        .health-item-label {
            font-size: 0.8125rem;
            font-weight: 600;
            color: var(--navy-800);
        }
        .health-item-value {
            font-size: 0.875rem;
            font-weight: 700;
            color: var(--navy-900);
        }
        .progress-track {
            height: 6px;
            background: var(--slate-100);
            border-radius: 3px;
            overflow: hidden;
        }
        .progress-fill {
            height: 100%;
            border-radius: 3px;
            transition: width 0.3s ease;
        }
        .fill-blue { background: var(--accent); }
        .fill-green { background: var(--success); }
        .fill-amber { background: var(--warning); }
        .fill-red { background: var(--danger); }
        .fill-slate { background: var(--slate-400); }

        /* Two-column layout */
        .two-col {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
        }

        /* Panel */
        .panel {
            background: var(--white);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-sm);
            overflow: hidden;
        }
        .panel-header {
            padding: 1rem 1.25rem;
            border-bottom: 1px solid var(--border);
            background: var(--slate-50);
        }
        .panel-header h3 {
            margin: 0;
            font-size: 0.9375rem;
            font-weight: 700;
            color: var(--navy-900);
        }
        .panel-body { padding: 0; }

        /* Risk list */
        .risk-list { list-style: none; margin: 0; padding: 0; }
        .risk-item {
            padding: 0.875rem 1.25rem;
            border-bottom: 1px solid var(--border);
            display: grid;
            grid-template-columns: auto 1fr auto;
            gap: 0.875rem;
            align-items: start;
            transition: background 0.12s;
        }
        .risk-item:last-child { border-bottom: none; }
        .risk-item:hover { background: var(--slate-50); }
        .risk-score-badge {
            width: 40px;
            height: 40px;
            border-radius: var(--radius);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.8125rem;
            font-weight: 700;
            flex-shrink: 0;
        }
        .risk-high { background: var(--danger-bg); color: var(--danger); }
        .risk-medium { background: var(--warning-bg); color: var(--warning); }
        .risk-low { background: var(--success-bg); color: var(--success); }
        .risk-item-name {
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--navy-900);
            margin-bottom: 0.125rem;
        }
        .risk-item-id {
            font-size: 0.75rem;
            color: var(--slate-400);
            font-family: 'Consolas', 'Courier New', monospace;
        }
        .risk-item-summary {
            font-size: 0.8125rem;
            color: var(--slate-500);
            margin-top: 0.25rem;
        }
        .risk-level-tag {
            font-size: 0.6875rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            white-space: nowrap;
        }
        .tag-high { background: var(--danger-bg); color: var(--danger); }
        .tag-medium { background: var(--warning-bg); color: var(--warning); }
        .tag-low { background: var(--success-bg); color: var(--success); }

        /* Timeline */
        .timeline-list { list-style: none; margin: 0; padding: 0; }
        .timeline-item {
            display: grid;
            grid-template-columns: 72px 1fr auto;
            gap: 1rem;
            padding: 0.875rem 1.25rem;
            border-bottom: 1px solid var(--border);
            align-items: center;
            transition: background 0.12s;
        }
        .timeline-item:last-child { border-bottom: none; }
        .timeline-item:hover { background: var(--slate-50); }
        .timeline-countdown {
            text-align: center;
        }
        .timeline-countdown .days {
            font-size: 1.125rem;
            font-weight: 700;
            color: var(--navy-900);
            line-height: 1.2;
        }
        .timeline-countdown .days-label {
            font-size: 0.6875rem;
            color: var(--slate-400);
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }
        .timeline-countdown.overdue .days { color: var(--danger); }
        .timeline-countdown.today .days { color: var(--accent); }
        .timeline-milestone {
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--navy-900);
        }
        .timeline-project {
            font-size: 0.8125rem;
            color: var(--slate-500);
        }
        .timeline-date {
            font-size: 0.8125rem;
            color: var(--slate-500);
            text-align: right;
            white-space: nowrap;
        }

        /* Register controls */
        .register-controls {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            align-items: center;
            margin-bottom: 1rem;
        }
        .filter-group {
            display: flex;
            flex-wrap: wrap;
            gap: 0.375rem;
        }
        .filter-btn {
            padding: 0.4375rem 0.875rem;
            font-size: 0.8125rem;
            font-weight: 500;
            border: 1px solid var(--border);
            border-radius: 6px;
            background: var(--white);
            color: var(--slate-600);
            cursor: pointer;
            transition: all 0.12s;
            font-family: inherit;
        }
        .filter-btn:hover {
            border-color: var(--slate-400);
            color: var(--navy-800);
        }
        .filter-btn.active {
            background: var(--navy-900);
            border-color: var(--navy-900);
            color: var(--white);
        }
        .search-input {
            margin-left: auto;
            padding: 0.4375rem 0.875rem;
            font-size: 0.8125rem;
            border: 1px solid var(--border);
            border-radius: 6px;
            background: var(--white);
            color: var(--navy-800);
            min-width: 220px;
            font-family: inherit;
            transition: border-color 0.12s, box-shadow 0.12s;
        }
        .search-input:focus {
            outline: none;
            border-color: var(--accent);
            box-shadow: 0 0 0 3px var(--accent-light);
        }
        .search-input::placeholder { color: var(--slate-400); }
        .result-count {
            font-size: 0.8125rem;
            color: var(--slate-500);
            width: 100%;
        }

        /* Table */
        .table-wrap {
            overflow-x: auto;
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            background: var(--white);
            box-shadow: var(--shadow-sm);
        }
        .register-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.8125rem;
        }
        .register-table th {
            text-align: left;
            padding: 0.75rem 1rem;
            font-size: 0.6875rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--slate-500);
            background: var(--slate-50);
            border-bottom: 1px solid var(--border);
            white-space: nowrap;
        }
        .register-table td {
            padding: 0.875rem 1rem;
            border-bottom: 1px solid var(--border);
            vertical-align: middle;
        }
        .register-table tbody tr.project-row {
            cursor: pointer;
            transition: background 0.12s;
        }
        .register-table tbody tr.project-row:hover { background: var(--slate-50); }
        .register-table tbody tr.project-row.hidden { display: none; }
        .register-table tbody tr.detail-row { display: none; background: var(--slate-50); }
        .register-table tbody tr.detail-row.open { display: table-row; }
        .register-table tbody tr.detail-row td { padding: 0; border-bottom: 1px solid var(--border); }

        .project-id {
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 0.75rem;
            color: var(--slate-500);
        }
        .project-name {
            font-weight: 600;
            color: var(--navy-900);
        }
        .category-tag {
            display: inline-block;
            font-size: 0.75rem;
            color: var(--slate-600);
        }
        .status-badge {
            display: inline-block;
            font-size: 0.6875rem;
            font-weight: 600;
            padding: 0.2rem 0.5rem;
            border-radius: 4px;
            text-transform: uppercase;
            letter-spacing: 0.03em;
            white-space: nowrap;
        }
        .status-planned { background: #f0f9ff; color: #0369a1; }
        .status-approved { background: #eff6ff; color: #1d4ed8; }
        .status-in_progress, .status-active { background: #ecfdf5; color: #047857; }
        .status-completed { background: var(--slate-100); color: var(--slate-600); }
        .status-on_hold { background: var(--warning-bg); color: var(--warning); }

        .budget-cell { font-variant-numeric: tabular-nums; white-space: nowrap; }
        .contractor-cell { max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .contractor-unassigned { color: var(--slate-400); font-style: italic; }

        .row-progress {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            min-width: 100px;
        }
        .row-progress-track {
            flex: 1;
            height: 5px;
            background: var(--slate-100);
            border-radius: 3px;
            overflow: hidden;
            min-width: 48px;
        }
        .row-progress-fill {
            height: 100%;
            border-radius: 3px;
        }
        .progress-complete { background: var(--success); }
        .progress-high { background: var(--accent); }
        .progress-mid { background: var(--warning); }
        .progress-low { background: var(--slate-400); }
        .row-progress-pct {
            font-size: 0.75rem;
            font-weight: 600;
            color: var(--slate-600);
            min-width: 32px;
            text-align: right;
        }

        .expand-icon {
            display: inline-block;
            width: 16px;
            height: 16px;
            color: var(--slate-400);
            transition: transform 0.15s;
        }
        .project-row.expanded .expand-icon { transform: rotate(90deg); }

        /* Detail panel */
        .detail-panel {
            padding: 1.25rem 1.5rem 1.5rem 2.5rem;
        }
        .detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
            gap: 1.25rem;
        }
        .detail-block h4 {
            margin: 0 0 0.375rem;
            font-size: 0.6875rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--slate-500);
        }
        .detail-block p {
            margin: 0;
            font-size: 0.8125rem;
            color: var(--navy-800);
        }
        .detail-block.full-width { grid-column: 1 / -1; }
        .risk-factors-list {
            margin: 0.375rem 0 0;
            padding-left: 1.125rem;
            font-size: 0.8125rem;
            color: var(--slate-600);
        }
        .risk-factors-list li { margin-bottom: 0.125rem; }
        .detail-milestones {
            list-style: none;
            margin: 0.375rem 0 0;
            padding: 0;
        }
        .detail-milestones li {
            font-size: 0.8125rem;
            color: var(--slate-600);
            padding: 0.25rem 0;
            display: flex;
            justify-content: space-between;
            gap: 1rem;
            border-bottom: 1px dashed var(--border);
        }
        .detail-milestones li:last-child { border-bottom: none; }

        .empty-state {
            padding: 2rem;
            text-align: center;
            color: var(--slate-500);
            font-size: 0.875rem;
        }

        @media (max-width: 960px) {
            .two-col { grid-template-columns: 1fr; }
            .header-meta { width: 100%; }
            .search-input { margin-left: 0; width: 100%; min-width: unset; }
        }
        @media (max-width: 640px) {
            .container { padding: 0 1rem; }
            main { padding: 1.25rem 0 2rem; }
            .page-header h1 { font-size: 1.375rem; }
            .metrics-grid { grid-template-columns: repeat(2, 1fr); }
            .timeline-item { grid-template-columns: 60px 1fr; }
            .timeline-date { display: none; }
            .register-table .hide-mobile { display: none; }
        }
    </style>
</head>
<body>
    <nav class="top-nav">
        <div class="container">
            <a href="/dashboard" class="back-link">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 3L5 8l5 5"/></svg>
                Back to Dashboard
            </a>
        </div>
    </nav>

    <main class="container">
        <!-- Section 1: Command Centre Header -->
        <header class="page-header">
            <div>
                <h1>Planned Renovations / Capital Works</h1>
                <p class="subtitle">Renovation Command Centre for monitoring capital works, contractor engagement, budget utilisation, and project delivery across the strata portfolio.</p>
            </div>
            <div class="header-meta">
                <div class="meta-card">
                    <div class="label">Reporting Date</div>
                    <div class="value"><?php echo renovationEsc($reportingDate); ?></div>
                </div>
                <div class="meta-card">
                    <div class="label">Active Projects</div>
                    <div class="value"><?php echo (int) $activeProjectCount; ?></div>
                </div>
                <div class="meta-card">
                    <div class="label">Portfolio Status</div>
                    <div class="value portfolio-status <?php echo renovationEsc($portfolioStatus['class']); ?>">
                        <?php echo renovationEsc($portfolioStatus['label']); ?>
                    </div>
                </div>
            </div>
        </header>

        <!-- Section 2: Portfolio Summary -->
        <section class="section" aria-labelledby="summary-heading">
            <div class="section-header">
                <h2 class="section-title" id="summary-heading">Portfolio Summary</h2>
            </div>
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-label">Total Projects</div>
                    <div class="metric-value"><?php echo (int) $summary['total_projects']; ?></div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Approved Budget</div>
                    <div class="metric-value"><?php echo renovationEsc(renovationFormatCurrency($summary['total_budget'])); ?></div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Amount Spent</div>
                    <div class="metric-value"><?php echo renovationEsc(renovationFormatCurrency($summary['total_spent'])); ?></div>
                    <div class="metric-sub"><?php echo renovationEsc(renovationFormatPercent($health['budget_utilisation'], 1)); ?> utilisation</div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Remaining Budget</div>
                    <div class="metric-value"><?php echo renovationEsc(renovationFormatCurrency($summary['remaining_budget'])); ?></div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Active Works</div>
                    <div class="metric-value"><?php echo (int) $summary['active_works']; ?></div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Completed Works</div>
                    <div class="metric-value"><?php echo (int) $summary['completed_works']; ?></div>
                </div>
                <div class="metric-card<?php echo $summary['attention_required'] > 0 ? ' highlight-attention' : ''; ?>">
                    <div class="metric-label">Requires Attention</div>
                    <div class="metric-value"><?php echo (int) $summary['attention_required']; ?></div>
                    <div class="metric-sub">High risk or blocked</div>
                </div>
            </div>
        </section>

        <!-- Section 3: Portfolio Health -->
        <section class="section" aria-labelledby="health-heading">
            <div class="section-header">
                <h2 class="section-title" id="health-heading">Portfolio Health</h2>
            </div>
            <div class="health-grid">
                <div class="health-item">
                    <div class="health-item-header">
                        <span class="health-item-label">Overall Completion</span>
                        <span class="health-item-value"><?php echo renovationEsc(renovationFormatPercent($health['completion_rate'], 0)); ?></span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill fill-blue" style="width: <?php echo min(100, $health['completion_rate']); ?>%"></div>
                    </div>
                </div>
                <div class="health-item">
                    <div class="health-item-header">
                        <span class="health-item-label">Budget Utilisation</span>
                        <span class="health-item-value"><?php echo renovationEsc(renovationFormatPercent($health['budget_utilisation'], 1)); ?></span>
                    </div>
                    <div class="progress-track">
                        <?php
                        $budgetFillClass = $health['budget_utilisation'] > 90 ? 'fill-red' : ($health['budget_utilisation'] > 70 ? 'fill-amber' : 'fill-green');
                        ?>
                        <div class="progress-fill <?php echo $budgetFillClass; ?>" style="width: <?php echo min(100, $health['budget_utilisation']); ?>%"></div>
                    </div>
                </div>
                <div class="health-item">
                    <div class="health-item-header">
                        <span class="health-item-label">Approval Rate</span>
                        <span class="health-item-value"><?php echo renovationEsc(renovationFormatPercent($health['approval_rate'], 0)); ?></span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill fill-green" style="width: <?php echo min(100, $health['approval_rate']); ?>%"></div>
                    </div>
                </div>
                <div class="health-item">
                    <div class="health-item-header">
                        <span class="health-item-label">Active Projects</span>
                        <span class="health-item-value"><?php echo (int) $summary['active_works']; ?> of <?php echo (int) $summary['total_projects']; ?></span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill fill-blue" style="width: <?php echo min(100, $health['active_rate']); ?>%"></div>
                    </div>
                </div>
                <div class="health-item">
                    <div class="health-item-header">
                        <span class="health-item-label">Completed Projects</span>
                        <span class="health-item-value"><?php echo (int) $summary['completed_works']; ?> of <?php echo (int) $summary['total_projects']; ?></span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill fill-slate" style="width: <?php echo min(100, $health['completed_rate']); ?>%"></div>
                    </div>
                </div>
                <div class="health-item">
                    <div class="health-item-header">
                        <span class="health-item-label">Projects at Risk</span>
                        <span class="health-item-value"><?php echo (int) $health['at_risk_count']; ?></span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill fill-red" style="width: <?php echo min(100, $health['at_risk_rate']); ?>%"></div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Sections 4 & 5: Risk Analysis + Timeline -->
        <div class="two-col section">
            <section aria-labelledby="risk-heading">
                <div class="section-header">
                    <h2 class="section-title" id="risk-heading">Renovation Risk Analysis</h2>
                </div>
                <div class="panel">
                    <div class="panel-header">
                        <h3>Projects ranked by risk score</h3>
                    </div>
                    <div class="panel-body">
                        <ul class="risk-list">
                            <?php foreach ($riskAnalysis as $project): ?>
                                <?php
                                $risk = $project['risk'];
                                $tagClass = 'tag-' . $risk['level'];
                                ?>
                                <li class="risk-item">
                                    <div class="risk-score-badge <?php echo renovationEsc(renovationRiskClass($risk['level'])); ?>">
                                        <?php echo (int) $risk['score']; ?>
                                    </div>
                                    <div>
                                        <div class="risk-item-name"><?php echo renovationEsc($project['name']); ?></div>
                                        <div class="risk-item-id"><?php echo renovationEsc($project['id']); ?></div>
                                        <div class="risk-item-summary"><?php echo renovationEsc($risk['summary']); ?></div>
                                    </div>
                                    <span class="risk-level-tag <?php echo renovationEsc($tagClass); ?>"><?php echo renovationEsc($risk['label']); ?></span>
                                </li>
                            <?php endforeach; ?>
                        </ul>
                    </div>
                </div>
            </section>

            <section aria-labelledby="timeline-heading">
                <div class="section-header">
                    <h2 class="section-title" id="timeline-heading">Upcoming Works Timeline</h2>
                </div>
                <div class="panel">
                    <div class="panel-header">
                        <h3>Next milestones across portfolio</h3>
                    </div>
                    <div class="panel-body">
                        <?php if (empty($upcomingMilestones)): ?>
                            <div class="empty-state">No upcoming milestones scheduled.</div>
                        <?php else: ?>
                            <ul class="timeline-list">
                                <?php foreach ($upcomingMilestones as $item): ?>
                                    <?php
                                    $countdownClass = '';
                                    if ($item['days_until'] < 0) {
                                        $countdownClass = 'overdue';
                                    } elseif ($item['days_until'] === 0) {
                                        $countdownClass = 'today';
                                    }
                                    $countdownText = renovationMilestoneCountdownLabel($item['days_until']);
                                    ?>
                                    <li class="timeline-item">
                                        <div class="timeline-countdown <?php echo renovationEsc($countdownClass); ?>">
                                            <div class="days"><?php echo renovationEsc($countdownText); ?></div>
                                            <div class="days-label">until milestone</div>
                                        </div>
                                        <div>
                                            <div class="timeline-milestone"><?php echo renovationEsc($item['milestone']); ?></div>
                                            <div class="timeline-project"><?php echo renovationEsc($item['project_name']); ?> &middot; <?php echo renovationEsc($item['project_status']); ?></div>
                                        </div>
                                        <div class="timeline-date"><?php echo renovationEsc($item['date_formatted']); ?></div>
                                    </li>
                                <?php endforeach; ?>
                            </ul>
                        <?php endif; ?>
                    </div>
                </div>
            </section>
        </div>

        <!-- Section 6 & 7: Register + Filtering -->
        <section class="section" aria-labelledby="register-heading">
            <div class="section-header">
                <h2 class="section-title" id="register-heading">Renovation Register</h2>
                <p class="section-desc">Click a row to expand project details</p>
            </div>

            <div class="register-controls">
                <div class="filter-group" role="group" aria-label="Filter projects">
                    <button type="button" class="filter-btn active" data-filter="all">All</button>
                    <button type="button" class="filter-btn" data-filter="active">Active</button>
                    <button type="button" class="filter-btn" data-filter="planned">Planned</button>
                    <button type="button" class="filter-btn" data-filter="in_progress">In Progress</button>
                    <button type="button" class="filter-btn" data-filter="approved">Approved</button>
                    <button type="button" class="filter-btn" data-filter="completed">Completed</button>
                    <button type="button" class="filter-btn" data-filter="high_risk">High Risk</button>
                </div>
                <input type="search" class="search-input" id="project-search" placeholder="Search by project name..." aria-label="Search projects">
                <span class="result-count" id="result-count"><?php echo (int) $summary['total_projects']; ?> projects shown</span>
            </div>

            <div class="table-wrap">
                <table class="register-table">
                    <thead>
                        <tr>
                            <th scope="col" style="width:24px"></th>
                            <th scope="col">Project ID</th>
                            <th scope="col">Project Name</th>
                            <th scope="col" class="hide-mobile">Category</th>
                            <th scope="col">Status</th>
                            <th scope="col" class="hide-mobile">Start</th>
                            <th scope="col" class="hide-mobile">Target</th>
                            <th scope="col">Budget</th>
                            <th scope="col" class="hide-mobile">Spent</th>
                            <th scope="col">Progress</th>
                            <th scope="col" class="hide-mobile">Contractor</th>
                            <th scope="col">Risk</th>
                        </tr>
                    </thead>
                    <tbody id="register-body">
                        <?php foreach ($projects as $index => $project): ?>
                            <?php
                            $filterGroups = renovationBuildFilterGroups($project);
                            $filterAttr = implode(' ', $filterGroups);
                            $progressClass = renovationProgressBarClass($project['progress']);
                            $contractor = $project['contractor'] ?? null;
                            $risk = $project['risk'];
                            ?>
                            <tr class="project-row"
                                data-filters="<?php echo renovationEsc($filterAttr); ?>"
                                data-name="<?php echo renovationEsc(strtolower($project['name'])); ?>"
                                data-index="<?php echo (int) $index; ?>"
                                tabindex="0"
                                role="button"
                                aria-expanded="false">
                                <td>
                                    <svg class="expand-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M6 4l4 4-4 4"/></svg>
                                </td>
                                <td><span class="project-id"><?php echo renovationEsc($project['id']); ?></span></td>
                                <td><span class="project-name"><?php echo renovationEsc($project['name']); ?></span></td>
                                <td class="hide-mobile"><span class="category-tag"><?php echo renovationEsc($project['category']); ?></span></td>
                                <td><span class="<?php echo renovationEsc(renovationStatusClass($project['status'])); ?>"><?php echo renovationEsc($project['status_label']); ?></span></td>
                                <td class="hide-mobile"><?php echo renovationEsc($project['start_date_formatted']); ?></td>
                                <td class="hide-mobile"><?php echo renovationEsc($project['target_completion_formatted']); ?></td>
                                <td class="budget-cell"><?php echo renovationEsc(renovationFormatCurrency((float) $project['budget'])); ?></td>
                                <td class="budget-cell hide-mobile"><?php echo renovationEsc(renovationFormatCurrency((float) $project['spent'])); ?></td>
                                <td>
                                    <div class="row-progress">
                                        <div class="row-progress-track">
                                            <div class="row-progress-fill <?php echo renovationEsc($progressClass); ?>" style="width: <?php echo (int) $project['progress']; ?>%"></div>
                                        </div>
                                        <span class="row-progress-pct"><?php echo (int) $project['progress']; ?>%</span>
                                    </div>
                                </td>
                                <td class="contractor-cell hide-mobile">
                                    <?php if ($contractor): ?>
                                        <?php echo renovationEsc($contractor); ?>
                                    <?php else: ?>
                                        <span class="contractor-unassigned">Unassigned</span>
                                    <?php endif; ?>
                                </td>
                                <td>
                                    <span class="risk-level-tag tag-<?php echo renovationEsc($risk['level']); ?>"><?php echo renovationEsc($risk['label']); ?></span>
                                </td>
                            </tr>
                            <tr class="detail-row" data-detail-for="<?php echo (int) $index; ?>">
                                <td colspan="12">
                                    <div class="detail-panel">
                                        <div class="detail-grid">
                                            <div class="detail-block full-width">
                                                <h4>Description</h4>
                                                <p><?php echo renovationEsc($project['description']); ?></p>
                                            </div>
                                            <div class="detail-block full-width">
                                                <h4>Latest Update</h4>
                                                <p><?php echo renovationEsc($project['latest_update']); ?></p>
                                            </div>
                                            <div class="detail-block">
                                                <h4>Budget</h4>
                                                <p><?php echo renovationEsc(renovationFormatCurrency((float) $project['budget'])); ?> approved<br>
                                                <?php echo renovationEsc(renovationFormatCurrency((float) $project['spent'])); ?> spent<br>
                                                <?php echo renovationEsc(renovationFormatCurrency((float) $project['remaining_budget'])); ?> remaining</p>
                                            </div>
                                            <div class="detail-block">
                                                <h4>Contractor</h4>
                                                <p><?php echo $contractor ? renovationEsc($contractor) : 'Not yet assigned'; ?></p>
                                            </div>
                                            <div class="detail-block">
                                                <h4>Timeline</h4>
                                                <p>Start: <?php echo renovationEsc($project['start_date_formatted']); ?><br>
                                                Target: <?php echo renovationEsc($project['target_completion_formatted']); ?><br>
                                                Priority: <?php echo renovationEsc(ucfirst($project['priority'])); ?></p>
                                            </div>
                                            <div class="detail-block">
                                                <h4>Approval State</h4>
                                                <p><?php echo renovationEsc($project['approval_label']); ?></p>
                                            </div>
                                            <div class="detail-block">
                                                <h4>Risk Assessment (<?php echo (int) $risk['score']; ?>/100)</h4>
                                                <?php if (!empty($risk['factors'])): ?>
                                                    <ul class="risk-factors-list">
                                                        <?php foreach ($risk['factors'] as $factor): ?>
                                                            <li><?php echo renovationEsc($factor); ?></li>
                                                        <?php endforeach; ?>
                                                    </ul>
                                                <?php else: ?>
                                                    <p>No significant risk factors identified.</p>
                                                <?php endif; ?>
                                            </div>
                                            <div class="detail-block full-width">
                                                <h4>Milestones</h4>
                                                <ul class="detail-milestones">
                                                    <?php foreach ($project['milestones'] ?? [] as $milestone): ?>
                                                        <li>
                                                            <span><?php echo renovationEsc($milestone['name']); ?></span>
                                                            <span><?php echo renovationEsc(renovationFormatDate(renovationParseDate($milestone['date'] ?? null))); ?> &middot; <?php echo renovationEsc(ucfirst($milestone['status'] ?? 'upcoming')); ?></span>
                                                        </li>
                                                    <?php endforeach; ?>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </section>
    </main>

    <script>
    (function () {
        var activeFilter = 'all';
        var searchQuery = '';
        var filterButtons = document.querySelectorAll('.filter-btn');
        var searchInput = document.getElementById('project-search');
        var resultCount = document.getElementById('result-count');
        var projectRows = document.querySelectorAll('.project-row');

        function applyFilters() {
            var visible = 0;
            var query = searchQuery.trim().toLowerCase();

            projectRows.forEach(function (row) {
                var filters = row.getAttribute('data-filters') || '';
                var name = row.getAttribute('data-name') || '';
                var filterMatch = activeFilter === 'all' || filters.split(' ').indexOf(activeFilter) !== -1;
                var searchMatch = !query || name.indexOf(query) !== -1;
                var show = filterMatch && searchMatch;

                row.classList.toggle('hidden', !show);

                if (!show) {
                    var index = row.getAttribute('data-index');
                    var detailRow = document.querySelector('[data-detail-for="' + index + '"]');
                    if (detailRow) {
                        detailRow.classList.remove('open');
                        row.classList.remove('expanded');
                        row.setAttribute('aria-expanded', 'false');
                    }
                }

                if (show) visible++;
            });

            resultCount.textContent = visible + ' project' + (visible === 1 ? '' : 's') + ' shown';
        }

        filterButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                filterButtons.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                activeFilter = btn.getAttribute('data-filter');
                applyFilters();
            });
        });

        searchInput.addEventListener('input', function () {
            searchQuery = searchInput.value;
            applyFilters();
        });

        function toggleRow(row) {
            var index = row.getAttribute('data-index');
            var detailRow = document.querySelector('[data-detail-for="' + index + '"]');
            if (!detailRow) return;

            var isOpen = detailRow.classList.contains('open');
            document.querySelectorAll('.detail-row.open').forEach(function (dr) {
                dr.classList.remove('open');
            });
            document.querySelectorAll('.project-row.expanded').forEach(function (pr) {
                pr.classList.remove('expanded');
                pr.setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                detailRow.classList.add('open');
                row.classList.add('expanded');
                row.setAttribute('aria-expanded', 'true');
            }
        }

        projectRows.forEach(function (row) {
            row.addEventListener('click', function () { toggleRow(row); });
            row.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleRow(row);
                }
            });
        });
    })();
    </script>
</body>
</html>
