
import { VexFlowPlayer } from "./score.js";
import OscServer from "./osc-client.js";
import { midiToVexFlowNote, splitTicksIntoVexflowRests } from "./mapper.js";

const player1 = new VexFlowPlayer('vf-canvas');
//player1.startInterval();

const player2 = new VexFlowPlayer('vf-canvas2');

function tidalEventSubscriber() {
  return (args) => {
    const message = OscServer.asDictionary(args);
    const duration = parseInt(Math.round(1 / ((message.cps * message.delta))));

    const durationMap = new Map();
    durationMap.set(1, 'w');
    durationMap.set(2, 'h');
    durationMap.set(4, 'q');
    durationMap.set(8, '8');
    durationMap.set(16, '16');
    durationMap.set(32, '32');
    durationMap.set(64, '64');

    const note = message.note + 60;

    const curr = {
      tick: player2.WHOLE / duration
      , cycle: parseInt(player2.WHOLE * (message.cycle % 1))
    }

    // Detect gap between curr and prev
    if (curr.cycle) {
      const prev = player2.notes.slice(-1).pop();

      if (player2.notes.length) {
        const tickgap = curr.cycle - (prev.cycle + prev.ticks);

        if (tickgap < 0) {
          const mappedTickRests = splitTicksIntoVexflowRests(curr.cycle);

          player2.clear();

          mappedTickRests.forEach(dur => {
            player2.addNote(['g/4'], dur, curr.cycle);
          });
        }
        else {

          const mappedTickRests = splitTicksIntoVexflowRests(tickgap);

          mappedTickRests.forEach(dur => {
            player2.addNote(['g/4'], dur, (prev.cycle + prev.ticks));
          });
        }
        // No prev? Detect offset
      } else if (!player2.notes.length && curr.cycle) {
        const tickgap = curr.cycle;
        const mappedTickRests = splitTicksIntoVexflowRests(tickgap);

        mappedTickRests.forEach(dur => {
          player2.addNote(['g/4'], dur, 0);
        });

      }
    }

    player2.addNote(midiToVexFlowNote(note, durationMap.get(duration))
      , curr.tick
      , curr.cycle)

  }
}

const oscEvalServer = new OscServer("ws://127.0.0.1:9998");
oscEvalServer.register("/dirt/play", tidalEventSubscriber());
oscEvalServer.start();



document.getElementById('clear').onclick = () => {
  player1.clear();
  player2.clear();
};

