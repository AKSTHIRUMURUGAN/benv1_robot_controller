# BEN V1 Robot Controller App

A comprehensive React Native app for controlling the BEN V1 ESP32-based robot with 6 servo motors. The app provides real-time control, position feedback, and multiple operation modes.

## Features

### 🤖 Robot Control
- **RC Control**: Hold-based directional controls (Forward, Backward, Left, Right, Stop)
- **Real-time Feedback**: Visual indication of active buttons
- **Speed Control**: Adjustable speed slider (0-100%)
- **WiFi Connection**: Direct connection to ESP32 Access Point

### 🎛️ Servo Control
- **6 Servo Motors**: Head, Shoulder, Bicep, Elbow, Wrist, Fingers
- **Real-time Positioning**: Live angle display and control
- **3 Mode System**: Save and recall different position sets
- **Loop Functionality**: Continuous automated movement patterns
- **Position Memory**: Save angles for each mode

### 📱 User Interface
- **Tab Navigation**: Easy switching between control screens
- **Visual Feedback**: Real-time status indicators
- **Responsive Design**: Works on mobile and web platforms
- **Dark Theme**: Professional robot control interface

## Hardware Requirements

### ESP32 Development Board
- ESP32 DevKit or similar
- 6x Servo Motors (SG90 or similar)
- Power supply (5V, 2A+ recommended)
- Jumper wires
- Breadboard (optional)

### Servo Connections
```
Servo 1 (Head):     GPIO 2
Servo 2 (Shoulder): GPIO 4
Servo 3 (Bicep):    GPIO 5
Servo 4 (Elbow):    GPIO 18
Servo 5 (Wrist):    GPIO 19
Servo 6 (Fingers):  GPIO 21
```

## Software Setup

### 1. ESP32 Setup
1. Install Arduino IDE
2. Install ESP32 board package
3. Install required libraries:
   - WiFi (included)
   - WebServer (included)
   - Servo (included)
   - ArduinoJson (install from Library Manager)

### 2. Upload ESP32 Code
1. Open `ESP32_Robot_Controller.ino` in Arduino IDE
2. Select your ESP32 board and COM port
3. Upload the code to ESP32
4. Open Serial Monitor (115200 baud) to verify startup

### 3. Mobile App Setup
1. Install Node.js and npm
2. Install Expo CLI: `npm install -g @expo/cli`
3. Navigate to project directory
4. Install dependencies: `npm install`
5. Start development server: `npm start`

## Usage Instructions

### Initial Setup
1. Power on the ESP32
2. Connect to WiFi network "BEN-V1-Robot" (password: "benv1robot123")
3. Open the BEN V1 mobile app
4. The app will automatically connect to the ESP32

### RC Control
- **Hold buttons** for continuous movement
- **Release buttons** to stop
- **Adjust speed** using the slider
- **Monitor active commands** in real-time

### Servo Control
1. **Select Mode** (1, 2, or 3) for different position sets
2. **Adjust servos** using sliders (0-180°)
3. **Save positions** for current mode
4. **Start/Stop loop** for automated movement
5. **View robot image** with servo annotations

### Mode System
- **Mode 1**: Default positions (90° each)
- **Mode 2**: Custom saved positions
- **Mode 3**: Custom saved positions
- **Mode switching** resets all servos to 90°

## API Endpoints

The ESP32 provides a REST API for robot control:

### RC Control
- `GET /forward` - Move forward
- `GET /backward` - Move backward
- `GET /left` - Turn left
- `GET /right` - Turn right
- `GET /stop` - Stop movement

### Servo Control
- `GET /servo?servo=0&angle=90&mode=1` - Set servo position
- `POST /save` - Save current positions for mode
- `GET /load?mode=1` - Load saved positions for mode

### System Control
- `GET /mode?mode=1` - Change mode
- `GET /loop?action=start` - Start loop
- `GET /loop?action=stop` - Stop loop
- `GET /status` - Get system status

## Troubleshooting

### Connection Issues
- Ensure ESP32 is powered and running
- Check WiFi connection to "RobotController"
- Verify IP address: 192.168.4.1
- Check Serial Monitor for error messages

### Servo Issues
- Verify servo connections to correct GPIO pins
- Check power supply (servos need 5V, 2A+)
- Ensure servos are properly grounded
- Test individual servos with basic Arduino code

### App Issues
- Restart the development server
- Clear app cache
- Check console for error messages
- Verify all dependencies are installed

## Customization

### Adding More Servos
1. Update `SERVO_COUNT` in ESP32 code
2. Add new servo pins to `SERVO_PINS` array
3. Add servo names to `SERVO_NAMES` array
4. Update mobile app servo arrays

### Changing WiFi Credentials
1. Modify `ssid` and `password` in ESP32 code
2. Update connection logic in mobile app
3. Re-upload ESP32 code

### UI Customization
- Modify colors in `constants/Colors.ts`
- Update styles in component files
- Add new screens in `app/(tabs)/` directory

## Safety Notes

- Always power off servos when not in use
- Be careful with servo movements to avoid injury
- Ensure stable power supply to prevent brownouts
- Keep fingers away from moving parts during operation

## Support

For technical support or feature requests, please refer to the project documentation or contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Compatibility**: React Native 0.81+, Expo SDK 54, ESP32 Arduino Core 2.0+

## Android build prerequisites and USB install

### Minimum requirements
- Windows 10/11
- Node.js 18+ and npm 9+
- Java 17 (JDK)
- Android SDK (Platform 36 + Build‑Tools 36.x) and Platform‑Tools (adb)
- 15–20 GB free disk space
- Android device (Android 7.0+ / API 24+) with USB debugging enabled

### Direct links
- JDK 17 (Temurin): `https://adoptium.net/temurin/releases/?version=17`
- Android Studio (SDK Manager): `https://developer.android.com/studio`
- Platform‑Tools (adb only): `https://developer.android.com/tools/releases/platform-tools`

### One‑time setup
1) Install JDK 17 and set for the session:
```powershell
$env:JAVA_HOME="C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot"
$env:GRADLE_JAVA_HOME=$env:JAVA_HOME
$env:Path="$env:JAVA_HOME\bin;$env:Path"
java -version  # should print 17.x
```
2) Ensure Android SDK path exists and is configured in `android/local.properties`:
```
sdk.dir=C:/Users/<YourUser>/AppData/Local/Android/Sdk
```
3) Phone: enable Developer Options → USB debugging; connect via USB and accept RSA prompt.

### Build a release APK and install over USB
```powershell
# From project root
npx expo run:android --variant release
```
APK will be built and installed to the connected device.

Alternative manual Gradle build and install:
```powershell
cd android
.\gradlew.bat clean
.\gradlew.bat assembleRelease
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r app\build\outputs\apk\release\app-release.apk
```

### Troubleshooting quick ref
- adb not found → install Platform‑Tools, or use full path:
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" devices
```
- JAVA_HOME wrong → ensure Java 17 and set env vars as above; Gradle also reads `org.gradle.java.home` in `android/gradle.properties`.
- SDK location not found → set `sdk.dir` in `android/local.properties` with forward slashes.
- Low disk space → free 15–20 GB; optionally set `GRADLE_USER_HOME` to another drive.
- Crash on launch → capture logs:
```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" logcat -c
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" logcat -v time "*:S" "AndroidRuntime:E" "ReactNative:V" "ReactNativeJS:V"
```