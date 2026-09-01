<?php

require_once __DIR__ . '/data.php';

/** Active work statuses used across portfolio calculations. */
const RENOVATION_ACTIVE_STATUSES = ['active', 'in_progress'];
const RENOVATION_COMPLETED_STATUS = 'completed';

function renovationToday(): DateTimeImmutable
{
    return new DateTimeImmutable('today');
}

function renovationParseDate(?string $date): ?DateTimeImmutable
{
    if ($date === null || trim($date) === '') {
        return null;
    }

    $parsed = DateTimeImmutable::createFromFormat('Y-m-d', $date);
    return ($parsed instanceof DateTimeImmutable) ? $parsed : null;
}

function renovationFormatDate(?DateTimeImmutable $date, string $fallback = '—'): string
{
    return $date instanceof DateTimeImmutable ? $date->format('d M Y') : $fallback;
}

function renovationFormatCurrency(float $amount): string
{
    return '$' . number_format($amount, 0, '.', ',');
}

function renovationFormatPercent(float $value, int $decimals = 0): string
{
    return number_format($value, $decimals) . '%';
}

function renovationEsc(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function renovationStatusLabel(string $status): string
{
    $labels = [
        'planned' => 'Planned',
        'approved' => 'Approved',
        'in_progress' => 'In Progress',
        'active' => 'Active',
        'completed' => 'Completed',
        'on_hold' => 'On Hold',
    ];

    return $labels[$status] ?? ucfirst(str_replace('_', ' ', $status));
}

function renovationApprovalLabel(string $approvalStatus): string
{
    $labels = [
        'approved' => 'Approved',
        'pending' => 'Pending',
        'conditional' => 'Conditional',
    ];

    return $labels[$approvalStatus] ?? ucfirst($approvalStatus);
}

function renovationIsActive(array $project): bool
{
    return in_array($project['status'], RENOVATION_ACTIVE_STATUSES, true);
}

function renovationIsCompleted(array $project): bool
{
    return ($project['status'] ?? '') === RENOVATION_COMPLETED_STATUS;
}

function renovationCalculateProgress(array $project): int
{
    if (renovationIsCompleted($project)) {
        return 100;
    }

    $progress = (int) ($project['progress'] ?? 0);
    return max(0, min(100, $progress));
}

function renovationBudgetUtilisation(array $project): float
{
    $budget = (float) ($project['budget'] ?? 0);
    $spent = (float) ($project['spent'] ?? 0);

    if ($budget <= 0) {
        return $spent > 0 ? 100.0 : 0.0;
    }

    return min(100.0, ($spent / $budget) * 100);
}

function renovationDaysUntil(?DateTimeImmutable $date, DateTimeImmutable $today): ?int
{
    if (!$date instanceof DateTimeImmutable) {
        return null;
    }

    return (int) $today->diff($date)->format('%r%a');
}

function renovationAssessRisk(array $project, DateTimeImmutable $today): array
{
    $score = 0;
    $factors = [];

    $status = $project['status'] ?? '';
    $approval = $project['approval_status'] ?? '';
    $priority = $project['priority'] ?? 'medium';
    $startDate = renovationParseDate($project['start_date'] ?? null);
    $targetDate = renovationParseDate($project['target_completion'] ?? null);
    $progress = renovationCalculateProgress($project);
    $budget = (float) ($project['budget'] ?? 0);
    $spent = (float) ($project['spent'] ?? 0);
    $contractor = $project['contractor'] ?? null;

    if ($approval !== 'approved') {
        $score += 25;
        $factors[] = 'Approval outstanding';
    }

    if ($contractor === null || trim((string) $contractor) === '') {
        $score += 15;
        $factors[] = 'No contractor assigned';
    }

    if ($startDate instanceof DateTimeImmutable && !renovationIsCompleted($project)) {
        $daysToStart = renovationDaysUntil($startDate, $today);
        if ($daysToStart !== null && $daysToStart >= 0 && $daysToStart <= 14 && !renovationIsActive($project)) {
            $score += 20;
            $factors[] = 'Scheduled start is approaching';
        }
        if ($daysToStart !== null && $daysToStart < 0 && $progress < 10 && $status !== 'on_hold') {
            $score += 15;
            $factors[] = 'Start date passed with minimal progress';
        }
    }

    if ($targetDate instanceof DateTimeImmutable && !renovationIsCompleted($project)) {
        $daysToCompletion = renovationDaysUntil($targetDate, $today);
        if ($daysToCompletion !== null && $daysToCompletion < 0) {
            $score += 25;
            $factors[] = 'Past target completion date';
        } elseif ($daysToCompletion !== null && $daysToCompletion <= 21 && $progress < 80) {
            $score += 10;
            $factors[] = 'Completion deadline approaching with low progress';
        }
    }

    if ($budget > 0 && $spent > $budget) {
        $score += 20;
        $factors[] = 'Expenditure exceeds approved budget';
    } elseif ($budget > 0 && ($spent / $budget) >= 0.9 && $progress < 75) {
        $score += 12;
        $factors[] = 'Budget nearly exhausted with incomplete works';
    }

    if ($status === 'on_hold') {
        $score += 10;
        $factors[] = 'Project on hold';
    }

    if ($approval === 'conditional') {
        $score += 8;
        $factors[] = 'Conditional approval pending resolution';
    }

    if ($priority === 'critical' && !renovationIsCompleted($project) && $progress < 100) {
        $score += 5;
        $factors[] = 'Critical priority project incomplete';
    }

    $score = min(100, $score);

    if ($score >= 50) {
        $level = 'high';
        $label = 'High';
    } elseif ($score >= 25) {
        $level = 'medium';
        $label = 'Medium';
    } else {
        $level = 'low';
        $label = 'Low';
    }

    $summary = $label . ' risk';
    if (!empty($factors)) {
        $summary .= ' — ' . implode(', ', array_slice($factors, 0, 2));
        if (count($factors) > 2) {
            $summary .= ', and ' . (count($factors) - 2) . ' more factor' . (count($factors) > 3 ? 's' : '');
        }
        $summary .= '.';
    } else {
        $summary .= ' — project tracking within acceptable parameters.';
    }

    return [
        'score' => $score,
        'level' => $level,
        'label' => $label,
        'factors' => $factors,
        'summary' => $summary,
    ];
}

function renovationEnrichProject(array $project, DateTimeImmutable $today): array
{
    $risk = renovationAssessRisk($project, $today);
    $budget = (float) ($project['budget'] ?? 0);
    $spent = (float) ($project['spent'] ?? 0);

    $project['progress'] = renovationCalculateProgress($project);
    $project['risk'] = $risk;
    $project['remaining_budget'] = max(0, $budget - $spent);
    $project['budget_utilisation'] = renovationBudgetUtilisation($project);
    $project['status_label'] = renovationStatusLabel($project['status'] ?? '');
    $project['approval_label'] = renovationApprovalLabel($project['approval_status'] ?? '');
    $project['start_date_formatted'] = renovationFormatDate(renovationParseDate($project['start_date'] ?? null));
    $project['target_completion_formatted'] = renovationFormatDate(renovationParseDate($project['target_completion'] ?? null));
    $project['requires_attention'] = $risk['level'] === 'high'
        || ($project['status'] ?? '') === 'on_hold'
        || (($project['approval_status'] ?? '') === 'pending' && renovationIsActive($project));

    return $project;
}

function renovationLoadProjects(DateTimeImmutable $today): array
{
    $projects = getRenovationProjects();

    $enriched = array_map(
        static fn(array $project): array => renovationEnrichProject($project, $today),
        $projects
    );

    usort($enriched, static function (array $a, array $b): int {
        return strcmp($a['id'], $b['id']);
    });

    return $enriched;
}

function renovationCalculatePortfolioSummary(array $projects): array
{
    $totalBudget = 0.0;
    $totalSpent = 0.0;
    $activeCount = 0;
    $completedCount = 0;
    $attentionCount = 0;

    foreach ($projects as $project) {
        $totalBudget += (float) ($project['budget'] ?? 0);
        $totalSpent += (float) ($project['spent'] ?? 0);

        if (renovationIsActive($project)) {
            $activeCount++;
        }

        if (renovationIsCompleted($project)) {
            $completedCount++;
        }

        if (!empty($project['requires_attention'])) {
            $attentionCount++;
        }
    }

    return [
        'total_projects' => count($projects),
        'total_budget' => $totalBudget,
        'total_spent' => $totalSpent,
        'remaining_budget' => max(0, $totalBudget - $totalSpent),
        'active_works' => $activeCount,
        'completed_works' => $completedCount,
        'attention_required' => $attentionCount,
    ];
}

function renovationCalculatePortfolioHealth(array $projects, array $summary): array
{
    $totalProjects = max(1, count($projects));
    $progressTotal = 0;
    $approvedCount = 0;
    $atRiskCount = 0;

    foreach ($projects as $project) {
        $progressTotal += renovationCalculateProgress($project);

        if (($project['approval_status'] ?? '') === 'approved') {
            $approvedCount++;
        }

        if (($project['risk']['level'] ?? '') === 'high') {
            $atRiskCount++;
        }
    }

    $completionRate = $progressTotal / $totalProjects;
    $budgetUtilisation = $summary['total_budget'] > 0
        ? ($summary['total_spent'] / $summary['total_budget']) * 100
        : 0.0;
    $approvalRate = ($approvedCount / $totalProjects) * 100;
    $activeRate = ($summary['active_works'] / $totalProjects) * 100;
    $completedRate = ($summary['completed_works'] / $totalProjects) * 100;
    $atRiskRate = ($atRiskCount / $totalProjects) * 100;

    return [
        'completion_rate' => $completionRate,
        'budget_utilisation' => $budgetUtilisation,
        'approval_rate' => $approvalRate,
        'active_rate' => $activeRate,
        'completed_rate' => $completedRate,
        'at_risk_count' => $atRiskCount,
        'at_risk_rate' => $atRiskRate,
    ];
}

function renovationDeterminePortfolioStatus(array $summary, array $health): array
{
    if ($health['at_risk_count'] >= 3 || $summary['attention_required'] >= 4) {
        return ['label' => 'At Risk', 'class' => 'status-at-risk'];
    }

    if ($health['at_risk_count'] >= 1 || $summary['attention_required'] >= 2) {
        return ['label' => 'Attention Required', 'class' => 'status-attention'];
    }

    return ['label' => 'On Track', 'class' => 'status-on-track'];
}

function renovationGetUpcomingMilestones(array $projects, DateTimeImmutable $today, int $limit = 12): array
{
    $milestones = [];

    foreach ($projects as $project) {
        foreach ($project['milestones'] ?? [] as $milestone) {
            $milestoneDate = renovationParseDate($milestone['date'] ?? null);
            if (!$milestoneDate instanceof DateTimeImmutable) {
                continue;
            }

            $status = $milestone['status'] ?? 'upcoming';
            if (in_array($status, ['completed'], true)) {
                continue;
            }

            $daysUntil = renovationDaysUntil($milestoneDate, $today);
            if ($daysUntil === null) {
                continue;
            }

            $milestones[] = [
                'project_id' => $project['id'],
                'project_name' => $project['name'],
                'milestone' => $milestone['name'],
                'date' => $milestoneDate,
                'date_formatted' => renovationFormatDate($milestoneDate),
                'days_until' => $daysUntil,
                'status' => $status,
                'status_label' => ucfirst(str_replace('_', ' ', $status)),
                'project_status' => $project['status_label'],
            ];
        }
    }

    usort($milestones, static function (array $a, array $b): int {
        return $a['date'] <=> $b['date'];
    });

    return array_slice($milestones, 0, $limit);
}

function renovationGetRiskAnalysis(array $projects): array
{
    $sorted = $projects;
    usort($sorted, static function (array $a, array $b): int {
        return ($b['risk']['score'] ?? 0) <=> ($a['risk']['score'] ?? 0);
    });

    return $sorted;
}

function renovationCountActiveProjects(array $projects): int
{
    $count = 0;
    foreach ($projects as $project) {
        if (renovationIsActive($project) || ($project['status'] ?? '') === 'approved') {
            $count++;
        }
    }
    return $count;
}

function renovationBuildFilterGroups(array $project): array
{
    $groups = ['all'];

    $status = $project['status'] ?? '';
    if (renovationIsActive($project)) {
        $groups[] = 'active';
    }
    if ($status === 'planned') {
        $groups[] = 'planned';
    }
    if ($status === 'in_progress') {
        $groups[] = 'in_progress';
    }
    if (($project['approval_status'] ?? '') === 'approved' && !renovationIsCompleted($project)) {
        $groups[] = 'approved';
    }
    if (renovationIsCompleted($project)) {
        $groups[] = 'completed';
    }
    if (($project['risk']['level'] ?? '') === 'high') {
        $groups[] = 'high_risk';
    }

    return array_unique($groups);
}

function renovationMilestoneCountdownLabel(?int $daysUntil): string
{
    if ($daysUntil === null) {
        return '—';
    }
    if ($daysUntil === 0) {
        return 'Today';
    }
    if ($daysUntil > 0) {
        return $daysUntil . ' day' . ($daysUntil === 1 ? '' : 's');
    }

    $overdue = abs($daysUntil);
    return $overdue . ' day' . ($overdue === 1 ? '' : 's') . ' overdue';
}

function renovationProgressBarClass(int $progress): string
{
    if ($progress >= 100) {
        return 'progress-complete';
    }
    if ($progress >= 70) {
        return 'progress-high';
    }
    if ($progress >= 35) {
        return 'progress-mid';
    }
    return 'progress-low';
}

function renovationRiskClass(string $level): string
{
    return 'risk-' . $level;
}

function renovationStatusClass(string $status): string
{
    return 'status-badge status-' . preg_replace('/[^a-z0-9_]/', '', $status);
}
