import { VexFlow } from "vexflow";
import { midiToVexFlowNote } from "./mapper.js";

export class VexFlowPlayer {
  intervalId = null;

  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.renderer = new VexFlow.Renderer(this.canvas, VexFlow.Renderer.Backends.CANVAS);
    this.ctx = this.renderer.getContext();
    this.ctx.fillStyle = "#f0f0ff";
    this.ctx.strokeStyle = "#f0f0ff";

    this.staveX = 10;
    this.staveY = 20;
    this.staveWidth = 660;
    this.WHOLE = 4096;

    this.notes = [];
    this.beams = [];
    this.currentTicks = 0;

    this.stave = new VexFlow.Stave(this.staveX, this.staveY, this.staveWidth);
    this.stave.addClef("treble").addTimeSignature("4/4");
    this.stave.setContext(this.ctx).draw();

    this.redraw();
  }

  clear() {
    this.notes = [];
    this.beams = [];
    this.currentTicks = 0;
    this.redraw();
  }

  // Convert duration string to VexFlow ticks
  durationToVexTicks(duration) {
    const base = { w: 1, h: 0.5, q: 0.25, 8: 0.125, 16: 0.0625, 32: 0.03125, 64: 0.015625, 128: 0.0078125 };
    return base[duration] * this.WHOLE;
  }

  checkIfBarEndWasReached() {
    const total = this.notes.reduce((sum, n) => sum + n.ticks, 0);
    return total >= this.WHOLE;
  }

  // Add a note with manual X position
  addNote(noteOrKeys, duration, cycle) {
    if (this.checkIfBarEndWasReached()) this.clear();

    let noteObj;

    if (noteOrKeys instanceof VexFlow.StaveNote) {
      noteObj = noteOrKeys; // Already a prepared note
    } else {
      noteObj = new VexFlow.StaveNote({ keys: noteOrKeys, duration });
    }

    noteObj.getStem().setStyle({ strokeStyle: "#f0f0ff" });

    const spaceFactor = 3.5;
    const initialOffset = 30;

    const ticks = this.durationToVexTicks(noteObj.getDuration());
    const x =
      this.stave.getNoteStartX() +
      (this.currentTicks / (4 * this.WHOLE)) *
      this.staveWidth *
      spaceFactor +
      initialOffset;

    noteObj.xManual = x;

    this.notes.push({ note: noteObj, ticks, cycle });
    this.currentTicks += ticks;

    this.updateBeams();
    this.redraw();
  }

  updateBeams() {
    this.beams.length = 0;
    let group = [];
    let accTicks = 0;

    this.notes.forEach(n => {
      const note = n.note;
      const dur = note.getDuration();
      const ticks = this.durationToVexTicks(dur) / this.WHOLE;

      // Only 8th or 16th notes can be beamed
      if (dur.includes("8") || dur.includes("16") || dur.includes("32") || dur.includes("64")) {
        group.push(note);
        accTicks += ticks;

        // Create a beam if the accumulated duration reaches a beat
        if (accTicks >= 0.25) {
          if (group.length > 1) this.beams.push(new VexFlow.Beam(group));
          group = [];
          accTicks = 0;
        }
      } else {
        // Non-beamable note: push current group if valid
        if (group.length > 1) this.beams.push(new VexFlow.Beam(group));
        group = [];
        accTicks = 0;
      }
    });

    // Push any remaining group at the end
    if (group.length > 1) {
      this.beams.push(new VexFlow.Beam(group));
    }
  }

  redraw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.stave.setContext(this.ctx).draw();

    this.notes.forEach(n => {
      const note = n.note;
      note.setStave(this.stave);
      note.setContext(this.ctx);

      const tickContext = new VexFlow.TickContext();
      tickContext.addTickable(note).preFormat();

      note.getAbsoluteX = () => note.xManual;
      note.draw();
    });

    this.beams.forEach(b => b.setContext(this.ctx).draw());
  }


  getRandomArbitrary(min, max) {
    return Math.random() * (max - min) + min;
  }

  startInterval() {
    // Kick off random generation if desired
    this.intervalId = setInterval(() => {
      const midi = Math.floor(this.getRandomArbitrary(55, 70));
      const durations = ["q", "8", "16"];
      const dur = durations[Math.ceil(this.getRandomArbitrary(0, 2))];
      this.addNote(midiToVexFlowNote(midi, dur));
    }, 200);
  }

  stopInterval() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}

