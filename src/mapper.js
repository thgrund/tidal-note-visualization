import { VexFlow } from "vexflow";

export function midiToVexFlowNote(midi, duration = "q") {
  const names = [
    "c",
    "c#",
    "d",
    "d#",
    "e",
    "f",
    "f#",
    "g",
    "g#",
    "a",
    "a#",
    "b"
  ];

  const noteIndex = midi % 12;
  const octave = Math.floor(midi / 12) - 1;
  const noteName = names[noteIndex];

  const vfNote = new VexFlow.StaveNote({
    keys: [`${noteName}/${octave}`],
    duration
  });

  if (noteName.includes("#"))
    vfNote.addModifier(new VexFlow.Accidental("#"), 0);

  return vfNote;
}


/**
* Convert ticks into a VexFlow duration string.
* 
* @param {number} ticks - duration in ticks
* @param {boolean} isRest - output a rest duration (default: true)
* @param {number} tpw - ticks per whole note (default: 4096)
* @returns {string} VexFlow duration string (e.g., "q", "8d", "16dd", "wr")
*/
// export function ticksToVexflowDuration(ticks, isRest = true, tpw = 4096) {
//   // supported VexFlow durations
//   const baseDurations = [
//     { name: "w", frac: 1 },   // whole
//     { name: "h", frac: 1 / 2 },   // half
//     { name: "q", frac: 1 / 4 },   // quarter
//     { name: "8", frac: 1 / 8 },
//     { name: "16", frac: 1 / 16 },
//     { name: "32", frac: 1 / 32 },
//     { name: "64", frac: 1 / 64 },
//     { name: "128", frac: 1 / 128 }
//   ];
// 
//   // try base + dotted + double-dotted versions
//   for (const dur of baseDurations) {
//     // tick value of undotted note
//     const baseTicks = tpw * dur.frac;
// 
//     // perfect match
//     if (ticks === baseTicks) {
//       return dur.name + (isRest ? "r" : "");
//     }
// 
//     // dotted note = base * 1.5
//     if (ticks === baseTicks * 1.5) {
//       return dur.name + "d" + (isRest ? "r" : "");
//     }
// 
//     // double-dotted note = base * 1.75
//     if (ticks === baseTicks * 1.75) {
//       return dur.name + "dd" + (isRest ? "r" : "");
//     }
//   }
// 
//   throw new Error(`No matching VexFlow duration for ${ticks} ticks.`);
// }


export function splitTicksIntoVexflowRests(ticks, tpw = 4096) {
  // non-dotted values, integer math only
  const durationTicks = [
    { name: "w", ticks: tpw },
    { name: "h", ticks: tpw / 2 },
    { name: "q", ticks: tpw / 4 },
    { name: "8", ticks: tpw / 8 },
    { name: "16", ticks: tpw / 16 },
    { name: "32", ticks: tpw / 32 },
    { name: "64", ticks: tpw / 64 },
    { name: "128", ticks: tpw / 128 }
  ];

  const results = [];

  // Greedy decomposition
  for (const dur of durationTicks) {
    while (ticks >= dur.ticks) {
      ticks -= dur.ticks;
      results.push(dur.name + "r");  // rest string
    }
  }

  // If anything remains, it means tpw did not divide down cleanly
  if (ticks !== 0) {
    console.log("🎸", results, ticks);
    throw new Error("Remaining ticks cannot be represented by standard rests.");
  }

  return results;
}

