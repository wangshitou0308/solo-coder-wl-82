import { getToday, daysFromNow, daysBetween } from './dateUtils';

export function getEquipmentStatus(
  expireDate: string,
  lastCheckDate: string,
  checkCycleDays: number
): 'normal' | 'warning' | 'expired' {
  const today = getToday();

  if (daysFromNow(expireDate) < 0) {
    return 'expired';
  }

  if (daysFromNow(expireDate) <= 30) {
    return 'warning';
  }

  const daysSinceLastCheck = daysBetween(lastCheckDate, today);
  if (daysSinceLastCheck > checkCycleDays) {
    return 'warning';
  }

  return 'normal';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'normal':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'warning':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'expired':
      return 'text-red-600 bg-red-50 border-red-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
}

export function getStatusText(status: string): string {
  switch (status) {
    case 'normal':
      return '正常';
    case 'warning':
      return '预警';
    case 'expired':
      return '已过期';
    default:
      return '未知';
  }
}

export function getResultText(result: string): string {
  switch (result) {
    case 'pass':
      return '合格';
    case 'fail':
      return '不合格';
    case 'pending':
      return '待检查';
    default:
      return '未知';
  }
}

export function getResultColor(result: string): string {
  switch (result) {
    case 'pass':
      return 'text-green-600 bg-green-50';
    case 'fail':
      return 'text-red-600 bg-red-50';
    case 'pending':
      return 'text-yellow-600 bg-yellow-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}

export function getGasStatusColor(status: string): string {
  switch (status) {
    case 'normal':
      return 'text-green-600';
    case 'warning':
      return 'text-yellow-600';
    case 'danger':
    case 'expired':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
}
