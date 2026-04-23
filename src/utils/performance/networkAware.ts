
interface NetworkInformation extends EventTarget {
  readonly effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  readonly downlink: number;
  readonly saveData: boolean;
  readonly rtt: number;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformation;
}

class NetworkAwareLoader {
  private connection: NetworkInformation | undefined;
  private isSlowConnection = false;
  private dataSaverMode = false;

  constructor() {
    this.connection = (navigator as NavigatorWithConnection).connection;
    this.detectConnectionQuality();
    this.setupEventListeners();
  }

  private detectConnectionQuality() {
    if (!this.connection) {
      // Fallback: assume slow connection on mobile
      this.isSlowConnection = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      return;
    }

    this.isSlowConnection = this.connection.effectiveType === 'slow-2g' || this.connection.effectiveType === '2g';
    this.dataSaverMode = this.connection.saveData;
  }

  private setupEventListeners() {
    if (this.connection) {
      this.connection.addEventListener('change', () => {
        this.detectConnectionQuality();
      });
    }
  }

  getImageQuality(): number {
    if (this.dataSaverMode) return 60;
    if (this.isSlowConnection) return 70;
    return 85;
  }

  shouldLazyLoad(): boolean {
    return this.isSlowConnection || this.dataSaverMode;
  }

  getMaxConcurrentRequests(): number {
    if (this.dataSaverMode) return 2;
    if (this.isSlowConnection) return 3;
    return 6;
  }

  shouldPreload(): boolean {
    return !this.isSlowConnection && !this.dataSaverMode;
  }

  getConnectionInfo() {
    return {
      isSlowConnection: this.isSlowConnection,
      dataSaverMode: this.dataSaverMode,
      effectiveType: this.connection?.effectiveType || 'unknown',
      downlink: this.connection?.downlink || 0,
    };
  }
}

export const networkAwareLoader = new NetworkAwareLoader();
