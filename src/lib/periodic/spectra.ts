// Representative observed, neutral-atom air wavelengths in nm, for the 380–780 nm display band.
// NIST Handbook finding lists 8–14: https://physics.nist.gov/PhysRefData/Handbook/Tables/findinglist8_a.htm
// B, Ge, As, Sb, Te and Fr use NIST ASD observed lines: https://physics.nist.gov/PhysRefData/ASD/lines_form.html
// Select up to three lines, strongest reported relative intensity first, at least 18 nm apart.
// In the ASD subset, transition probability breaks ties or supplies an order when intensity is absent.
const visibleLines: Readonly<Partial<Record<string, readonly number[]>>> = {
  H: [656.285, 486.136, 434.046],
  He: [587.561, 388.865, 447.148],
  Li: [670.793, 610.365, 460.29],
  Be: [381.345, 457.266, 698.275],
  B: [582.107, 624.457, 563.307],
  C: [538.034, 601.322],
  N: [744.229, 575.25, 648.27],
  O: [777.194, 615.677, 700.223],
  F: [685.603, 703.747, 775.47],
  Ne: [692.947, 717.394, 748.887],
  Na: [588.995, 568.821, 498.281],
  Mg: [383.829, 518.36, 457.11],
  Al: [396.152, 669.601],
  Si: [390.552, 728.917, 570.84],
  P: [619.902],
  S: [469.413, 675.716],
  Cl: [754.707, 774.497, 725.662],
  Ar: [763.511, 696.543, 738.398],
  K: [766.49, 691.108, 404.414],
  Ca: [422.673, 643.907, 714.815],
  Sc: [391.181, 508.156, 567.183],
  Ti: [399.864, 430.591, 453.324],
  V: [437.923, 411.178, 385.584],
  Cr: [425.433, 520.841, 391.916],
  Mn: [403.076, 380.672, 475.405],
  Fe: [382.043, 404.581, 516.749],
  Co: [389.408, 412.132],
  Ni: [385.83],
  Cu: [521.82, 406.264, 465.112],
  Zn: [481.053, 636.235],
  Ga: [417.204, 639.656],
  Ge: [422.656, 468.583, 569.196],
  As: [545.132, 506.898],
  Se: [473.078, 706.207],
  Br: [635.073, 655.98, 614.86],
  Kr: [587.092, 557.029, 760.155],
  Rb: [420.18, 775.765, 740.817],
  Sr: [460.733, 640.847, 496.226],
  Y: [410.236, 464.37, 619.172],
  Zr: [386.387, 468.78, 407.27],
  Nb: [405.894, 380.292, 460.677],
  Mo: [386.41, 550.649, 414.355],
  Tc: [403.163, 429.706, 485.359],
  Ru: [419.989, 455.451, 392.593],
  Rh: [385.652, 421.114, 467.503],
  Pd: [421.295, 389.42],
  Ag: [520.908, 546.55, 768.777],
  Cd: [643.847, 508.582, 734.567],
  In: [451.13, 410.175, 570.991],
  Sn: [380.101, 452.473, 563.168],
  Sb: [403.354, 563.194, 764.826],
  Te: [683.765, 775.91, 719.108],
  I: [511.929, 661.966, 740.206],
  Xe: [473.415, 491.651, 631.806],
  Cs: [697.33, 672.328, 760.89],
  Ba: [553.548, 611.078, 649.876],
  La: [521.186, 624.993, 545.515],
  Ce: [569.923, 515.969, 594.086],
  Pr: [495.137, 469.577, 513.344],
  Nd: [463.424, 492.453, 562.054],
  Pm: [476.257, 499.71, 643.193],
  Sm: [429.674, 484.17, 383.448],
  Eu: [459.403, 521.51, 583.098],
  Gd: [422.585, 384.328, 404.501],
  Tb: [432.647, 383.026, 406.156],
  Dy: [421.171, 458.936, 386.88],
  Ho: [410.38, 435.073, 381.186],
  Er: [400.797, 381.033, 421.843],
  Tm: [409.419, 388.313, 435.993],
  Yb: [398.799, 555.647, 457.621],
  Lu: [384.118, 412.473, 451.857],
  Hf: [382.073, 417.434, 723.71],
  Ta: [406.14, 468.188, 648.537],
  W: [400.875, 429.461, 381.748],
  Re: [422.746, 451.331, 488.914],
  Os: [426.085, 396.363, 479.399],
  Ir: [380.012, 426.81],
  Pt: [381.869, 411.867, 444.255],
  Au: [460.751, 406.507, 479.258],
  Hg: [435.833, 546.073, 404.656],
  Tl: [535.046],
  Pb: [405.781, 589.562, 722.897],
  Bi: [472.253],
  Po: [417.052, 449.321],
  Rn: [745, 705.542, 434.96],
  Fr: [717.987, 650.724, 585.349],
  Ra: [482.591, 566.081, 714.121],
  Ac: [417.998, 471.658, 388.556],
  Th: [380.308, 401.25, 419.302],
  Pa: [398.223, 694.572, 736.825],
  U: [381.199, 404.275, 435.574],
  Np: [697.209, 398.689, 504.466],
  Pu: [420.648, 648.885, 630.466],
  Am: [605.464, 428.926, 466.279],
  Cm: [381.63, 401.617, 421.162],
  Bk: [380.234, 432.958, 476.54],
  Cf: [403.545, 424.238, 517.396],
  Es: [380.149, 516.174, 561.551],
};

export function spectrumLines(symbol: string): readonly number[] {
  return visibleLines[symbol] ?? [];
}

// Display hues approximate a monochromatic line on an sRGB screen. Lightness is adjusted in CSS for each theme.
const wavelengthHues = [
  [380, 278],
  [410, 268],
  [440, 244],
  [462, 220],
  [485, 198],
  [500, 168],
  [520, 133],
  [550, 96],
  [570, 64],
  [580, 48],
  [590, 40],
  [610, 20],
  [645, 4],
  [700, 0],
  [780, 0],
] as const;

export function lineColor(nm: number): string {
  let hue: number = wavelengthHues[0][1];
  for (let i = 1; i < wavelengthHues.length; i++) {
    const [start, from] = wavelengthHues[i - 1];
    const [end, to] = wavelengthHues[i];
    hue = to;
    if (nm <= end) {
      hue = from + (to - from) * Math.max(0, (nm - start) / (end - start));
      break;
    }
  }
  return `hsl(${Math.round(hue)} 86% 58%)`;
}

// Every known isotope is radioactive for Tc, Pm and the elements from Bi onward.
export function hasNoStableIsotope(atomicNumber: number): boolean {
  return atomicNumber === 43 || atomicNumber === 61 || (atomicNumber >= 83 && atomicNumber <= 118);
}
