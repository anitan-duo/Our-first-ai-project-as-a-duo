// Haptic feedback simulation for web

export function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'light'): void {
  if (typeof window === 'undefined') return;

  // Try native vibration API first
  if ('vibrator' in navigator || 'vibrate' in navigator) {
    const patterns: Record<string, number | number[]> = {
      light: 10,
      medium: 25,
      heavy: 50,
      success: [10, 30, 10],
      error: [50, 20, 50],
    };

    const pattern = patterns[type];
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }
}

export function hapticTap(): void {
  triggerHaptic('light');
}

export function hapticSuccess(): void {
  triggerHaptic('success');
}

export function hapticError(): void {
  triggerHaptic('error');
}

export function hapticHeavy(): void {
  triggerHaptic('heavy');
}
