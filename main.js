// ----------------------
// 1. USB Serial (Arduino)
// ----------------------
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

const port = new SerialPort({
  path: "COM3", // troque pela porta certa
  baudRate: 9600,
});

const parser = port.pipe(new ReadlineParser());

// Quando o Arduino mandar algo pela USB
parser.on("data", (data) => {
  console.log("Arduino → JS:", data);
  notifyBLE(data); // envia via Bluetooth para o celular
});

// Enviar algo para o Arduino
function sendToArduino(msg) {
  port.write(msg + "\n");
}

// ----------------------
// 2. Bluetooth BLE
// ----------------------
const bleno = require("bleno");

let updateValueCallback = null;

bleno.on("stateChange", (state) => {
  if (state === "poweredOn") {
    console.log("Bluetooth ligado. Anunciando serviço...");
    bleno.startAdvertising("ArduinoGateway", ["1234"]);
  } else {
    bleno.stopAdvertising();
  }
});

bleno.on("advertisingStart", () => {
  bleno.setServices([
    new bleno.PrimaryService({
      uuid: "1234",
      characteristics: [
        // Característica para enviar dados do Arduino para o celular
        new bleno.Characteristic({
          uuid: "abcd",
          properties: ["notify"],
          onSubscribe: (callback) => {
            updateValueCallback = callback;
            console.log("Celular conectado!");
          },
          onUnsubscribe: () => {
            updateValueCallback = null;
          },
        }),

        // Característica para receber comandos do celular
        new bleno.Characteristic({
          uuid: "dcba",
          properties: ["write"],
          onWriteRequest: (data, offset, withoutResp, callback) => {
            const msg = data.toString();
            console.log("Celular → JS:", msg);
            sendToArduino(msg); // manda para o Arduino
            callback(bleno.Characteristic.RESULT_SUCCESS);
          },
        }),
      ],
    }),
  ]);
});

// Envia dados via BLE para o celular
function notifyBLE(msg) {
  if (updateValueCallback) {
    const buffer = Buffer.from(msg.toString());
    updateValueCallback(buffer);
  }
}
