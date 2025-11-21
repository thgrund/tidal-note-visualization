> [!WARNING]  
> Be cautious! This is currently just a proof of concept

This project allows to visualize TidalCycles events to music standard notation with vexflow.

![Editor](./assets/img/demo.gif)

This is only useful, when you wanna create music, that is representable in music standard notation.

To try it out, you should consider these constraints:
- Only use one orbit at a time
- Use single notes (no stacked notes)
- Only use patterns with whole, half, quarter, 8, 16, 32 and 64th notes or rests (no triplets).
## How to install

You need `npm` , `node` and `npx` to try out this software. 

You simply need to run `npm i` and then execute two commands:
```zsh
node ./src/osc-server.js
npx serve
```

This starts a local websocket bridge on port `9999` and launches a dev server. Then you can access the example app in you browser under `localhost:3000`.

## Configure TidalCycles target

You can simply add a new target to your TidalCycles `BootTidal.hs` file to send your TidalCycles events to this app like this: 

```haskell
let vexflowTarget = Target {oName = "vexflow", oAddress = "127.0.0.1", oPort = 9999, oLatency = ((3/10)), oSchedule = Live, oWindow = Nothing, oHandshake = False, oBusPort = Nothing }

tidalInst <- mkTidalWith [
  (superdirtTarget { oLatency = (0.15) }, [superdirtShape])
  , (vexflowTarget, [superdirtShape])] 
(defaultConfig {cFrameTimespan = 1/50, cProcessAhead = 3/10})

```
## Feature wish list

- Control the stave settings with TidalCycles (like clefs, keys, time signatures)
- Allow polyphonic notes (stacked notes, i.e. chords )
- Support multiple TidalCycles streams
- Display drums properly (bd, sn, cr etc.) in the proper note system.
- Ultimately! Integrate this in Pulsar (displays directly under the code)