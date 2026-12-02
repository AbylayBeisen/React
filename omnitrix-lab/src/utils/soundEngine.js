import tfmnSound from "../assets/omnitrix-recalibrated-tfmn.mp3";
import toSound from "../assets/omnitrix-recalibrated-to.mp3";

class SoundEngine {
  constructor() {
    this.muted = false;
    this.sources = {
      activate: tfmnSound,
      deactivate: toSound
    };
  }

  unlock() {}

  playSource(key) {
    if (this.muted || typeof Audio === "undefined" || !this.sources[key]) {
      return;
    }
    try {
      const audio = new Audio(this.sources[key]);
      audio.volume = 0.9;
      const promise = audio.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {});
      }
    } catch {}
  }

  playDialTick() {}

  playActivate() {
    this.playSource("activate");
  }

  playDeactivate() {
    this.playSource("deactivate");
  }

  playStabilize() {}

  playAlert() {}
}

export const soundEngine = new SoundEngine();