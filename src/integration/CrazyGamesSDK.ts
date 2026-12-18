interface CrazyGamesGlobal {
  SDK?: {
    init?: () => Promise<void>;
    game?: {
      sdkGameLoadingStart?: () => void;
      sdkGameLoadingStop?: () => void;
      gameplayStart?: () => void;
      gameplayStop?: () => void;
      happytime?: () => void;
    };
    ad?: {
      requestAd?: (
        type: 'midgame' | 'rewarded',
        callbacks: {
          adStarted?: () => void;
          adFinished?: () => void;
          adError?: (err: unknown) => void;
        }
      ) => void;
    };
  };
}

export class CrazyGamesSDK {
  private get sdk() {
    return (window as unknown as { CrazyGames?: CrazyGamesGlobal }).CrazyGames?.SDK;
  }

  async init(): Promise<void> {
    try {
      await this.sdk?.init?.();
    } catch {
      // Standalone browser fallback
    }
  }

  loadingStart(): void {
    try {
      this.sdk?.game?.sdkGameLoadingStart?.();
    } catch {}
  }

  loadingStop(): void {
    try {
      this.sdk?.game?.sdkGameLoadingStop?.();
    } catch {}
  }

  gameplayStart(): void {
    try {
      this.sdk?.game?.gameplayStart?.();
    } catch {}
  }

  gameplayStop(): void {
    try {
      this.sdk?.game?.gameplayStop?.();
    } catch {}
  }

  happytime(): void {
    try {
      this.sdk?.game?.happytime?.();
    } catch {}
  }

  requestAd(type: 'midgame' | 'rewarded', onComplete: (rewarded: boolean) => void): void {
    const ad = this.sdk?.ad;
    if (!ad?.requestAd) {
      onComplete(false);
      return;
    }
    try {
      ad.requestAd(type, {
        adFinished: () => onComplete(true),
        adError: () => onComplete(false)
      });
    } catch {
      onComplete(false);
    }
  }
}
