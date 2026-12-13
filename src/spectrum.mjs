// Folia supplies a mono Uint8Array. The upstream envelope expects 2 × 64 floats.
// Keep every FFT bin, including narrow peaks between the old sample positions.
export function fillBands(fft, samples) {
  for (let i=0;i<64;i++) {
    const start = Math.floor(i*fft.length/64)
    const end = Math.max(start+1, Math.floor((i+1)*fft.length/64))
    let peak=0
    for(let j=start;j<end;j++) if(fft[j]>peak) peak=fft[j]
    samples[i]=samples[i+64]=peak/255
  }
}
// Expressive, non-repeating fallback pulse when no real-time host FFT is available.
export function fillPlaybackPulse(time, samples) {
  const kick = Math.pow(0.5 + 0.5 * Math.sin(time * 3.6), 2.4)
  const swell = 0.5 + 0.5 * Math.sin(time * 1.15 + 0.7)
  const shimmer = 0.5 + 0.5 * Math.sin(time * 5.2 + 1.9)
  for (let i=0;i<64;i++) {
    let v
    if (i < 8) v = 0.14 + 0.54 * kick * (0.72 + 0.28 * Math.sin(time * 2.1 + i * 0.45))
    else if (i < 32) v = 0.12 + 0.36 * swell * (0.55 + 0.45 * Math.sin(time * 3.1 + i * 0.36))
    else v = 0.08 + 0.24 * shimmer * (0.5 + 0.5 * Math.sin(time * 4.7 + i * 0.52))
    samples[i] = samples[i+64] = Math.min(1, Math.max(0, v))
  }
}
