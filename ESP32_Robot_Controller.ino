/*
 * BEN V1 Robot Controller
 * ESP32-based robot control system
 * Compatible with React Native BEN V1 Robot Control App
 * 
 * Features:
 * - WiFi Access Point for mobile connection
 * - 6 Servo Motor Control (Head, Shoulder, Bicep, Elbow, Wrist, Fingers)
 * - Real-time position feedback
 * - 3 Mode system with position memory
 * - RC Control commands
 * - Loop functionality
 */

#include <WiFi.h>
#include <WebServer.h>
#include <Servo.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* ssid = "BEN-V1-Robot";
const char* password = "benv1robot123";

// Servo Configuration
const int SERVO_COUNT = 6;
const int SERVO_PINS[SERVO_COUNT] = {2, 4, 5, 18, 19, 21}; // GPIO pins for servos
const String SERVO_NAMES[SERVO_COUNT] = {"Head", "Shoulder", "Bicep", "Elbow", "Wrist", "Fingers"};

// Servo objects
Servo servos[SERVO_COUNT];

// Current positions
int currentPositions[SERVO_COUNT] = {90, 90, 90, 90, 90, 90};
int targetPositions[SERVO_COUNT] = {90, 90, 90, 90, 90, 90};

// Mode system
int currentMode = 1;
int savedPositions[3][SERVO_COUNT] = {
  {90, 90, 90, 90, 90, 90}, // Mode 1
  {90, 90, 90, 90, 90, 90}, // Mode 2
  {90, 90, 90, 90, 90, 90}  // Mode 3
};

// RC Control
bool isMoving = false;
String currentCommand = "";

// Loop system
bool isLooping = false;
unsigned long lastLoopTime = 0;
int loopStep = 0;

// Web server
WebServer server(80);

void setup() {
  Serial.begin(115200);
  
  // Initialize servos
  for (int i = 0; i < SERVO_COUNT; i++) {
    servos[i].attach(SERVO_PINS[i]);
    servos[i].write(90);
    delay(100);
  }
  
  // Setup WiFi Access Point
  WiFi.softAP(ssid, password);
  IPAddress IP = WiFi.softAPIP();
  Serial.print("AP IP address: ");
  Serial.println(IP);
  
  // Setup web server routes
  setupRoutes();
  
  server.begin();
  Serial.println("BEN V1 Robot Controller Ready!");
  Serial.println("Connect to WiFi: " + String(ssid));
  Serial.println("Password: " + String(password));
}

void loop() {
  server.handleClient();
  updateServos();
  handleLoop();
}

void setupRoutes() {
  // RC Control routes
  server.on("/forward", handleForward);
  server.on("/backward", handleBackward);
  server.on("/left", handleLeft);
  server.on("/right", handleRight);
  server.on("/stop", handleStop);
  
  // Servo control
  server.on("/servo", handleServo);
  
  // Mode control
  server.on("/mode", handleMode);
  
  // Save/Load positions
  server.on("/save", HTTP_POST, handleSave);
  server.on("/load", handleLoad);
  
  // Loop control
  server.on("/loop", handleLoop);
  
  // Status
  server.on("/status", handleStatus);
  
  // Root
  server.on("/", handleRoot);
}

void handleRoot() {
  String html = "<!DOCTYPE html><html><head><title>BEN V1 Robot Controller</title></head><body>";
  html += "<h1>BEN V1 Robot Controller Status</h1>";
  html += "<p>Mode: " + String(currentMode) + "</p>";
  html += "<p>Looping: " + String(isLooping ? "Yes" : "No") + "</p>";
  html += "<p>Current Command: " + currentCommand + "</p>";
  html += "<h2>Servo Positions:</h2>";
  for (int i = 0; i < SERVO_COUNT; i++) {
    html += "<p>" + SERVO_NAMES[i] + ": " + String(currentPositions[i]) + "°</p>";
  }
  html += "</body></html>";
  
  server.send(200, "text/html", html);
}

void handleForward() {
  currentCommand = "forward";
  isMoving = true;
  server.send(200, "text/plain", "Moving forward");
  Serial.println("Command: Forward");
}

void handleBackward() {
  currentCommand = "backward";
  isMoving = true;
  server.send(200, "text/plain", "Moving backward");
  Serial.println("Command: Backward");
}

void handleLeft() {
  currentCommand = "left";
  isMoving = true;
  server.send(200, "text/plain", "Turning left");
  Serial.println("Command: Left");
}

void handleRight() {
  currentCommand = "right";
  isMoving = true;
  server.send(200, "text/plain", "Turning right");
  Serial.println("Command: Right");
}

void handleStop() {
  currentCommand = "stop";
  isMoving = false;
  server.send(200, "text/plain", "Stopped");
  Serial.println("Command: Stop");
}

void handleServo() {
  if (server.hasArg("servo") && server.hasArg("angle")) {
    int servoIndex = server.arg("servo").toInt();
    int angle = server.arg("angle").toInt();
    
    if (servoIndex >= 0 && servoIndex < SERVO_COUNT && angle >= 0 && angle <= 180) {
      targetPositions[servoIndex] = angle;
      
      // Real-time feedback
      Serial.println("Servo " + String(servoIndex) + " (" + SERVO_NAMES[servoIndex] + ") -> " + String(angle) + "°");
      
      server.send(200, "text/plain", "Servo " + String(servoIndex) + " set to " + String(angle));
    } else {
      server.send(400, "text/plain", "Invalid servo or angle");
    }
  } else {
    server.send(400, "text/plain", "Missing parameters");
  }
}

void handleMode() {
  if (server.hasArg("mode")) {
    int newMode = server.arg("mode").toInt();
    if (newMode >= 1 && newMode <= 3) {
      currentMode = newMode;
      
      // Reset all servos to starting positions
      for (int i = 0; i < SERVO_COUNT; i++) {
        targetPositions[i] = 90;
        currentPositions[i] = 90;
        servos[i].write(90);
      }
      
      Serial.println("Mode changed to: " + String(currentMode));
      server.send(200, "text/plain", "Mode set to " + String(currentMode));
    } else {
      server.send(400, "text/plain", "Invalid mode");
    }
  } else {
    server.send(400, "text/plain", "Missing mode parameter");
  }
}

void handleSave() {
  if (server.hasArg("plain")) {
    DynamicJsonDocument doc(1024);
    deserializeJson(doc, server.arg("plain"));
    
    if (doc.containsKey("angles") && doc.containsKey("mode")) {
      int mode = doc["mode"];
      if (mode >= 1 && mode <= 3) {
        JsonArray angles = doc["angles"];
        for (int i = 0; i < SERVO_COUNT && i < angles.size(); i++) {
          savedPositions[mode - 1][i] = angles[i];
        }
        
        Serial.println("Saved positions for mode " + String(mode));
        server.send(200, "text/plain", "Positions saved for mode " + String(mode));
      } else {
        server.send(400, "text/plain", "Invalid mode");
      }
    } else {
      server.send(400, "text/plain", "Invalid data");
    }
  } else {
    server.send(400, "text/plain", "No data received");
  }
}

void handleLoad() {
  if (server.hasArg("mode")) {
    int mode = server.arg("mode").toInt();
    if (mode >= 1 && mode <= 3) {
      for (int i = 0; i < SERVO_COUNT; i++) {
        targetPositions[i] = savedPositions[mode - 1][i];
      }
      
      Serial.println("Loaded positions for mode " + String(mode));
      server.send(200, "text/plain", "Positions loaded for mode " + String(mode));
    } else {
      server.send(400, "text/plain", "Invalid mode");
    }
  } else {
    server.send(400, "text/plain", "Missing mode parameter");
  }
}

void handleLoop() {
  if (server.hasArg("action")) {
    String action = server.arg("action");
    if (action == "start") {
      isLooping = true;
      loopStep = 0;
      Serial.println("Loop started");
      server.send(200, "text/plain", "Loop started");
    } else if (action == "stop") {
      isLooping = false;
      Serial.println("Loop stopped");
      server.send(200, "text/plain", "Loop stopped");
    } else {
      server.send(400, "text/plain", "Invalid action");
    }
  } else {
    server.send(400, "text/plain", "Missing action parameter");
  }
}

void handleStatus() {
  DynamicJsonDocument doc(1024);
  doc["mode"] = currentMode;
  doc["looping"] = isLooping;
  doc["moving"] = isMoving;
  doc["command"] = currentCommand;
  
  JsonArray positions = doc.createNestedArray("positions");
  for (int i = 0; i < SERVO_COUNT; i++) {
    positions.add(currentPositions[i]);
  }
  
  String response;
  serializeJson(doc, response);
  server.send(200, "application/json", response);
}

void updateServos() {
  for (int i = 0; i < SERVO_COUNT; i++) {
    if (currentPositions[i] != targetPositions[i]) {
      if (currentPositions[i] < targetPositions[i]) {
        currentPositions[i]++;
      } else {
        currentPositions[i]--;
      }
      servos[i].write(currentPositions[i]);
      delay(15); // Smooth movement
    }
  }
}

void handleLoop() {
  if (isLooping && millis() - lastLoopTime > 100) { // 100ms interval
    lastLoopTime = millis();
    
    // Move all servos in a wave pattern
    for (int i = 0; i < SERVO_COUNT; i++) {
      int angle = 90 + 45 * sin((loopStep + i * 30) * PI / 180);
      targetPositions[i] = constrain(angle, 0, 180);
    }
    
    loopStep += 5;
    if (loopStep >= 360) loopStep = 0;
  }
}
