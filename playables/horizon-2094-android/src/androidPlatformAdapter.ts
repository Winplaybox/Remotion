interface PlayGamesNativePlugin {
  isSignedIn(): Promise<{ authenticated: boolean }>;
  signIn(): Promise<{ authenticated: boolean }>;
  loadCloudSave(): Promise<{ data: string }>;
  writeCloudSave(opts: { data: string; description?: string }): Promise<{ saved: boolean }>;
  submitScore(opts: { leaderboardId: string; score: number }): Promise<{ submitted: boolean }>;
  showLeaderboard(opts: { leaderboardId?: string }): Promise<void>;
}

function getPlayGamesPlugin(): PlayGamesNativePlugin | undefined {
  const cap = (window as unknown as { Capacitor?: { Plugins?: { PlayGamesBridge?: PlayGamesNativePlugin } } })
    .Capacitor;
  return cap?.Plugins?.PlayGamesBridge;
}

/**
 * Android-only Google Play Games Services v2 adapter sharing the exact same JSON save schema
 * as the YouTube Playables edition (never imported into the YouTube Playables bundle).
 */
export class AndroidPlayGamesAdapter {
  private readonly globalLeaderboardId = 'CgkI_REPLACE_GLOBAL_ID';

  public async ensureSignedIn(): Promise<boolean> {
    const plugin = getPlayGamesPlugin();
    if (!plugin) return false;
    const status = await plugin.isSignedIn();
    if (status.authenticated) return true;
    const manual = await plugin.signIn();
    return manual.authenticated;
  }

  public async loadSaveJson(): Promise<string | null> {
    const plugin = getPlayGamesPlugin();
    if (!plugin) return null;
    try {
      const res = await plugin.loadCloudSave();
      return res.data || null;
    } catch {
      return null;
    }
  }

  public async saveJson(serialized: string): Promise<void> {
    const plugin = getPlayGamesPlugin();
    if (!plugin) return;
    try {
      await plugin.writeCloudSave({
        data: serialized,
        description: 'HORIZON 2094 Driver Profile'
      });
    } catch {
      // Fallback handled by local storage
    }
  }

  public async submitGlobalScore(score: number): Promise<void> {
    const plugin = getPlayGamesPlugin();
    if (!plugin) return;
    await plugin.submitScore({
      leaderboardId: this.globalLeaderboardId,
      score: Math.max(0, Math.floor(score))
    });
  }

  public async openNativeLeaderboard(): Promise<void> {
    const plugin = getPlayGamesPlugin();
    if (!plugin) return;
    await plugin.showLeaderboard({ leaderboardId: this.globalLeaderboardId });
  }
}
