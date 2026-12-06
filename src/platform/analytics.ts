const GAME_ID = import.meta.env.VITE_BYTEBREW_GAME_ID?.trim();
const SDK_KEY = import.meta.env.VITE_BYTEBREW_SDK_KEY?.trim();

type Brew = {
  initializeByteBrew(appID: string, appKey: string, appVersion: string): void;
  newCustomEvent(eventName: string, value?: object): void;
};

let sdk: Brew | null = null;
const queue: Array<[string, Record<string, string | number | boolean>]> = [];

export function initAnalytics(version: string): void {
  if (!GAME_ID || !SDK_KEY) {
    return;
  }
  const gameId = GAME_ID;
  const sdkKey = SDK_KEY;
  void import("bytebrew-web-sdk")
    .then((mod) => {
      mod.ByteBrew.initializeByteBrew(gameId, sdkKey, version);
      sdk = mod.ByteBrew;
      for (const [name, props] of queue.splice(0)) {
        send(name, props);
      }
    })
    .catch(() => {
      queue.length = 0;
    });
}

export function track(
  name: string,
  props: Record<string, string | number | boolean> = {},
): void {
  if (!GAME_ID || !SDK_KEY) {
    return;
  }
  if (sdk) {
    send(name, props);
    return;
  }
  if (queue.length < 40) {
    queue.push([name, props]);
  }
}

function send(name: string, props: object): void {
  try {
    sdk?.newCustomEvent(name, props);
  } catch {
    return;
  }
}
