import { fromBuffer } from "osc-min";

export default class OscServerBrowser {
  url = null;
  ws = null;
  subscribers = new Map();

  /**
   * @param {string} url WebSocket server URL, e.g., "ws://localhost:8080"
   */
  constructor(url) {
    this.url = url;
  }

  start() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);

      this.ws.binaryType = "arraybuffer";

      this.ws.addEventListener("open", () => {
        console.log(`Connected to OSC WebSocket server at ${this.url}`);
        resolve();
      });

      this.ws.addEventListener("message", (event) => {
        try {

          // Convert ArrayBuffer to Buffer for osc-min
          const uint8Array = new Uint8Array(event.data);

          const oscMessage = fromBuffer(uint8Array);

          if (oscMessage.oscType === "bundle") {
            oscMessage.elements.forEach((element) => {
              this.handleOscMessage(element.address, element.args);
            });
          } else {
            this.handleOscMessage(oscMessage.address, oscMessage.args);
          }
        } catch (err) {
          console.error("Failed to parse OSC message:", err);
        }
      });

      this.ws.addEventListener("error", (err) => {
        console.error("WebSocket error:", err);
        reject(err);
      });
    });
  }

  handleOscMessage(address, args) {
    const subscriber = this.subscribers.get(address);

    if (subscriber) {
      subscriber(args);
    } else {
      console.warn(`Received OSC message on unsupported ${address} address`);
    }
  }

  stop() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  destroy() {
    this.stop();
  }

  register(address, listener) {
    this.subscribers.set(address, listener);
  }

  static asDictionary(oscArgs) {
    const dictionary = {};
    for (let i = 0; i < oscArgs.length; i += 2) {
      dictionary[oscArgs[i].value] = oscArgs[i + 1].value;
    }
    return dictionary;
  }
}
