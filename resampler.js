// Streaming polyphase resampler (Kaiser-windowed sinc) between any two integer rates.
class Resampler {
  constructor(inRate, outRate) {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a), g = gcd(inRate, outRate);
    this.L = outRate / g; this.M = inRate / g;
    this.half = Math.ceil(24 * Math.max(1, inRate / outRate));
    const taps = (this.taps = 2 * this.half), fc = 0.94 * Math.min(1, outRate / inRate), beta = 7;
    const i0 = x => { let s = 1, t = 1; for (let k = 1; k < 30; k++) { t *= (x / (2 * k)) ** 2; s += t; } return s; };
    this.table = new Float32Array(this.L * taps);
    for (let p = 0; p < this.L; p++) {
      let sum = 0;
      for (let i = 0; i < taps; i++) {
        const t = i - this.half + 1 - p / this.L, w = t / this.half, a = Math.PI * fc * t;
        const v = Math.abs(w) >= 1 ? 0 : (a ? Math.sin(a) / a : 1) * i0(beta * Math.sqrt(1 - w * w)) / i0(beta);
        this.table[p * taps + i] = v; sum += v;
      }
      for (let i = 0; i < taps; i++) this.table[p * taps + i] /= sum;
    }
    this.reset();
  }
  reset() { this.buf = new Float32Array(this.half - 1); this.pos = 0; this.phase = 0; }
  process(x) {
    const { L, M, taps, table } = this;
    const b = new Float32Array(this.buf.length + x.length);
    b.set(this.buf); b.set(x, this.buf.length);
    const out = new Float32Array(Math.ceil(b.length * L / M) + 1);
    let n = 0, pos = this.pos, ph = this.phase;
    while (pos + taps <= b.length) {
      let s = 0;
      for (let i = 0, o = ph * taps; i < taps; i++) s += b[pos + i] * table[o + i];
      out[n++] = s;
      ph += M; pos += Math.floor(ph / L); ph %= L;
    }
    const cut = Math.min(pos, b.length);
    this.buf = b.slice(cut); this.pos = pos - cut; this.phase = ph;
    return out.slice(0, n);
  }
  flush() { return this.process(new Float32Array(this.half)); }
}
