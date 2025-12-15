
const int laserPin  = 8;    
const int ldrPin    = A5;   
const int buzzerPin = 12;   
const int ledPin    = 13;   

int valorLDR = 0;
bool alarmeAtivo = true;    

void setup() {
  Serial.begin(9600);       
  pinMode(laserPin,  OUTPUT);
  pinMode(buzzerPin, OUTPUT);
  pinMode(ldrPin,    INPUT);
  pinMode(ledPin,    OUTPUT);
}

void loop() {

 
  digitalWrite(laserPin, HIGH);


  valorLDR = analogRead(ldrPin);


  Serial.print("LDR:");
  Serial.println(valorLDR);

  Serial.println("TEMP:25");


  if (alarmeAtivo && valorLDR > 200) {
    digitalWrite(buzzerPin, HIGH);
  } else {
    digitalWrite(buzzerPin, LOW);
  }


  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();

    if (cmd == "LED_ON") {
      digitalWrite(ledPin, HIGH);
      Serial.println("ACK:LED_ON");
    } 
    else if (cmd == "LED_OFF") {
      digitalWrite(ledPin, LOW);
      Serial.println("ACK:LED_OFF");
    }
    else if (cmd == "ALARME_ON") {
      alarmeAtivo = true;
      Serial.println("ACK:ALARME_ON");
    }
    else if (cmd == "ALARME_OFF") {
      alarmeAtivo = false;
      digitalWrite(buzzerPin, LOW);
      Serial.println("ACK:ALARME_OFF");
    }
  }

 
  delay(1000);
}
