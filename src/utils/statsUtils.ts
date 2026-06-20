export function calculateCoverage(total: number, normal: number): number {
  if (total <= 0) return 0;
  const coverage = (normal / total) * 100;
  return Math.round(coverage * 100) / 100;
}

export function calculateSafetyScore(data: {
  expired: number;
  warning: number;
  normal: number;
  pendingCheck: number;
}): number {
  const { expired, warning, normal, pendingCheck } = data;
  const total = expired + warning + normal + pendingCheck;

  if (total <= 0) return 100;

  const expiredPenalty = expired * 100;
  const warningPenalty = warning * 30;
  const pendingPenalty = pendingCheck * 10;
  const totalPenalty = expiredPenalty + warningPenalty + pendingPenalty;

  const maxPenalty = total * 100;
  const score = 100 - (totalPenalty / maxPenalty) * 100;

  return Math.max(0, Math.min(100, Math.round(score * 100) / 100));
}

export function getRiskLevel(
  expiredCount: number,
  warningCount: number
): 'low' | 'medium' | 'high' {
  if (expiredCount > 0) {
    return 'high';
  }

  if (warningCount >= 5) {
    return 'medium';
  }

  return 'low';
}
