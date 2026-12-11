import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export type HapticEvent = 'reveal' | 'warning' | 'vote' | 'special' | 'victory';

class HapticService {
  private enabled = true;

  configure(enabled: boolean) {
    this.enabled = enabled;
  }

  trigger(event: HapticEvent) {
    if (!this.enabled) return;

    if (Capacitor.isNativePlatform()) {
      void this.triggerNative(event);
      return;
    }

    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;

    try {
      switch (event) {
        case 'reveal':
          navigator.vibrate(25);
          break;
        case 'warning':
          navigator.vibrate([30, 40, 30]);
          break;
        case 'vote':
          navigator.vibrate(35);
          break;
        case 'special':
          navigator.vibrate([40, 50, 60]);
          break;
        case 'victory':
          navigator.vibrate([50, 40, 50, 40, 90]);
          break;
      }
    } catch {
      // Safe no-op on unsupported platforms
    }
  }

  private async triggerNative(event: HapticEvent): Promise<void> {
    try {
      switch (event) {
        case 'reveal':
          await Haptics.impact({ style: ImpactStyle.Light });
          break;
        case 'warning':
          await Haptics.notification({ type: NotificationType.Warning });
          break;
        case 'vote':
          await Haptics.impact({ style: ImpactStyle.Medium });
          break;
        case 'special':
          await Haptics.impact({ style: ImpactStyle.Heavy });
          break;
        case 'victory':
          await Haptics.notification({ type: NotificationType.Success });
          break;
      }
    } catch {
      // Safe no-op
    }
  }
}

export const hapticService = new HapticService();
