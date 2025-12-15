// USB Serial (Arduino)
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
const axios = require("axios");

// URLs
const BASE_URL = "https://localhost:5555/alarm";
const ACTIVE_URL = BASE_URL + "/active";
const INACTIVE_URL = BASE_URL + "/inactive";

// Serial config
const port = new SerialPort({
  path: "COM3", // porta USB do Arduino
  baudRate: 9600,
});

const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

parser.on("data", async (data) => {
  const value = Number(data.trim());

  console.log("Arduino → JS:", value);

  if (isNaN(value)) return;

  try {
    if (value < 200) {
      await sendActive(value);
    } else {
      await sendInactive(value);
    }
  } catch (err) {
    console.error("Erro ao enviar HTTP:", err.message);
  }
});

// WIFI / HTTP INTEGRATION
async function sendActive(value) {
  console.log("POST → /active");

  await axios.post(ACTIVE_URL, {
    sensorValue: value,
    status: "active",
  });
}

async function sendInactive(value) {
  console.log("POST → /deactive");

  await axios.post(INACTIVE_URL, {
    sensorValue: value,
    status: "deactive",
  });
}
