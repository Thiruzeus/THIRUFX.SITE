export interface ScaleMargins {
  top: number;
  bottom: number;
}

export interface OscillatorPaneDescriptor {
  id: string;
  label: string;
  color: string;
}

export interface ComputedOscillatorPane extends OscillatorPaneDescriptor {
  scaleId: string;
  scaleMargins: ScaleMargins;
  topPercent: number;
  heightPercent: number;
}

export interface ComputedChartPaneLayout {
  mainMargins: ScaleMargins;
  volumeMargins: ScaleMargins | null;
  volumeTopPercent: number | null;
  oscillators: ComputedOscillatorPane[];
}

const GAP = 0.015;
const BOTTOM_PAD = 0.01;
const MAIN_TOP = 0.05;

function round4(n: number): number {
  return Number(n.toFixed(4));
}

export function computeChartPaneLayout(
  showVolume: boolean,
  oscillators: OscillatorPaneDescriptor[]
): ComputedChartPaneLayout {
  const count = oscillators.length;

  if (count === 0) {
    if (!showVolume) {
      return {
        mainMargins: { top: MAIN_TOP, bottom: 0.04 },
        volumeMargins: null,
        volumeTopPercent: null,
        oscillators: [],
      };
    }
    const volEnd = 1 - BOTTOM_PAD; // 0.99
    const volTop = 0.87;
    const mainEnd = volTop - GAP; // 0.855
    return {
      mainMargins: { top: MAIN_TOP, bottom: round4(1 - mainEnd) },
      volumeMargins: { top: volTop, bottom: round4(1 - volEnd) },
      volumeTopPercent: round4(volTop * 100),
      oscillators: [],
    };
  }

  const oscHeight =
    count === 1
      ? 0.17
      : count === 2
      ? 0.14
      : count === 3
      ? 0.115
      : Math.max(0.055, Math.min(0.105, (0.46 - (count - 1) * GAP) / count));

  const totalOscSpan = count * oscHeight + (count - 1) * GAP;
  const oscStartTop = 1 - BOTTOM_PAD - totalOscSpan;

  const computedOscillators: ComputedOscillatorPane[] = oscillators.map((osc, idx) => {
    const bandTop = round4(oscStartTop + idx * (oscHeight + GAP));
    const bandEnd = round4(bandTop + oscHeight);
    return {
      ...osc,
      scaleId: `scale_${osc.id}`,
      scaleMargins: {
        top: bandTop,
        bottom: round4(1 - bandEnd),
      },
      topPercent: round4(bandTop * 100),
      heightPercent: round4(oscHeight * 100),
    };
  });

  let volumeMargins: ScaleMargins | null = null;
  let volumeTopPercent: number | null = null;
  let mainEnd: number;

  if (showVolume) {
    const volHeight = count >= 3 ? 0.07 : 0.095;
    const volEnd = round4(oscStartTop - GAP);
    const volTop = round4(volEnd - volHeight);
    volumeMargins = {
      top: volTop,
      bottom: round4(1 - volEnd),
    };
    volumeTopPercent = round4(volTop * 100);
    mainEnd = round4(volTop - GAP);
  } else {
    mainEnd = round4(oscStartTop - GAP);
  }

  return {
    mainMargins: {
      top: MAIN_TOP,
      bottom: round4(Math.max(0.05, 1 - mainEnd)),
    },
    volumeMargins,
    volumeTopPercent,
    oscillators: computedOscillators,
  };
}
