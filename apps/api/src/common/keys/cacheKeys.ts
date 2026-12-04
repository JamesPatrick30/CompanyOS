export default class CacheKeys {
    static readonly ONBOARD_SESSION = 'onboard-session';

    public static onboardTokenKey(sessionId: string): string {
        return `onboard-session:${sessionId}`;
    }
}