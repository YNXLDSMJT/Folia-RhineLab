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
