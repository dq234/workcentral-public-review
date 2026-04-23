// Advanced Gesture Navigation System
export interface GestureConfig {
  swipeThreshold: number;
  velocityThreshold: number;
  enableSwipeNavigation: boolean;
  enablePinchZoom: boolean;
  enableRotation: boolean;
}

interface TouchPoint {
  id: number;
  x: number;
  y: number;
  timestamp: number;
}

interface GestureState {
  startPoints: TouchPoint[];
  currentPoints: TouchPoint[];
  startDistance: number;
  startAngle: number;
  startTime: number;
}

export class AdvancedGestureNavigator {
  private config: GestureConfig;
  private gestureState: GestureState | null = null;
  private navigationCallbacks: Map<string, Function> = new Map();
  private isEnabled = true;

  constructor(config: Partial<GestureConfig> = {}) {
    this.config = {
      swipeThreshold: 50,
      velocityThreshold: 0.5,
      enableSwipeNavigation: true,
      enablePinchZoom: false,
      enableRotation: false,
      ...config
    };

    this.initialize();
  }

  private initialize(): void {
    if (!('ontouchstart' in window)) return;

    document.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    document.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    document.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
    document.addEventListener('touchcancel', this.handleTouchCancel.bind(this), { passive: false });
  }

  private handleTouchStart(event: TouchEvent): void {
    if (!this.isEnabled) return;

    const touches = Array.from(event.touches);
    this.gestureState = {
      startPoints: touches.map(touch => ({
        id: touch.identifier,
        x: touch.clientX,
        y: touch.clientY,
        timestamp: Date.now()
      })),
      currentPoints: [],
      startDistance: touches.length >= 2 ? this.getDistance(touches[0], touches[1]) : 0,
      startAngle: touches.length >= 2 ? this.getAngle(touches[0], touches[1]) : 0,
      startTime: Date.now()
    };
  }

  private handleTouchMove(event: TouchEvent): void {
    if (!this.isEnabled || !this.gestureState) return;

    const touches = Array.from(event.touches);
    this.gestureState.currentPoints = touches.map(touch => ({
      id: touch.identifier,
      x: touch.clientX,
      y: touch.clientY,
      timestamp: Date.now()
    }));

    // Handle multi-touch gestures
    if (touches.length >= 2 && this.config.enablePinchZoom) {
      this.handlePinchGesture(touches);
    }

    if (touches.length >= 2 && this.config.enableRotation) {
      this.handleRotationGesture(touches);
    }
  }

  private handleTouchEnd(event: TouchEvent): void {
    if (!this.isEnabled || !this.gestureState) return;

    const endTime = Date.now();
    const duration = endTime - this.gestureState.startTime;

    // Handle swipe gestures for navigation
    if (this.config.enableSwipeNavigation && this.gestureState.startPoints.length === 1) {
      this.handleSwipeGesture(duration);
    }

    this.gestureState = null;
  }

  private handleTouchCancel(): void {
    this.gestureState = null;
  }

  private handleSwipeGesture(duration: number): void {
    if (!this.gestureState || this.gestureState.currentPoints.length === 0) return;

    const startPoint = this.gestureState.startPoints[0];
    const endPoint = this.gestureState.currentPoints[0];

    const deltaX = endPoint.x - startPoint.x;
    const deltaY = endPoint.y - startPoint.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const velocity = distance / duration;

    if (distance < this.config.swipeThreshold || velocity < this.config.velocityThreshold) {
      return;
    }

    // Determine swipe direction
    const angle = Math.atan2(deltaY, deltaX) * 180 / Math.PI;
    let direction: string;

    if (angle >= -45 && angle <= 45) {
      direction = 'right';
    } else if (angle >= 45 && angle <= 135) {
      direction = 'down';
    } else if (angle >= -135 && angle <= -45) {
      direction = 'up';
    } else {
      direction = 'left';
    }

    this.triggerNavigation(direction, { distance, velocity, duration });
  }

  private handlePinchGesture(touches: Touch[]): void {
    if (!this.gestureState || touches.length < 2) return;

    const currentDistance = this.getDistance(touches[0], touches[1]);
    const scale = currentDistance / this.gestureState.startDistance;

    this.triggerNavigation('pinch', { scale, distance: currentDistance });
  }

  private handleRotationGesture(touches: Touch[]): void {
    if (!this.gestureState || touches.length < 2) return;

    const currentAngle = this.getAngle(touches[0], touches[1]);
    const rotation = currentAngle - this.gestureState.startAngle;

    this.triggerNavigation('rotate', { rotation, angle: currentAngle });
  }

  private getDistance(touch1: Touch, touch2: Touch): number {
    const deltaX = touch2.clientX - touch1.clientX;
    const deltaY = touch2.clientY - touch1.clientY;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
  }

  private getAngle(touch1: Touch, touch2: Touch): number {
    const deltaX = touch2.clientX - touch1.clientX;
    const deltaY = touch2.clientY - touch1.clientY;
    return Math.atan2(deltaY, deltaX) * 180 / Math.PI;
  }

  private triggerNavigation(gesture: string, data: any): void {
    const callback = this.navigationCallbacks.get(gesture);
    if (callback) {
      callback(data);
    }

    // Trigger global gesture event
    const event = new CustomEvent('advanced-gesture', {
      detail: { gesture, data }
    });
    document.dispatchEvent(event);
  }

  // Public API
  onGesture(gesture: string, callback: Function): void {
    this.navigationCallbacks.set(gesture, callback);
  }

  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
    this.gestureState = null;
  }

  updateConfig(newConfig: Partial<GestureConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Navigation helpers
  setupRouterNavigation(router: any): void {
    this.onGesture('left', () => {
      if (window.history.length > 1) {
        router.navigate(-1);
      }
    });

    this.onGesture('right', () => {
      // Implement forward navigation if available
      if ('navigation' in window && (window as any).navigation.canGoForward) {
        (window as any).navigation.forward();
      }
    });
  }

  setupPageNavigation(): void {
    this.onGesture('up', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    this.onGesture('down', () => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    });
  }
}

export const gestureNavigator = new AdvancedGestureNavigator();
export default gestureNavigator;