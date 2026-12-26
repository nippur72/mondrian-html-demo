// AudioWorklet: hands microphone samples (first channel) to the page in 2048-sample pieces.
registerProcessor('capture', class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(2048); this.n = 0; }
  process([input]) {
    if (input[0]) {
      for (const v of input[0]) {
        this.buf[this.n++] = v;
        if (this.n === this.buf.length) { this.port.postMessage(this.buf); this.n = 0; }
      }
    }
    return true;
  }
});
