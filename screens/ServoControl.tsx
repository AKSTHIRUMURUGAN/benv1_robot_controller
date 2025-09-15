import Slider from "@react-native-community/slider";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function ServoControl() {
  const router = useRouter();
  const [mode, setMode] = useState(1);
  const [isLooping, setIsLooping] = useState(false);
  const [loopInterval, setLoopInterval] = useState<NodeJS.Timeout | null>(null);
  
  // Store servo positions for each mode
  const [modeData, setModeData] = useState({
    1: [90, 90, 90, 90, 90, 90],
    2: [90, 90, 90, 90, 90, 90],
    3: [90, 90, 90, 90, 90, 90],
  });
  
  // Current servo positions (based on current mode)
  const [servoPositions, setServoPositions] = useState(modeData[1]);
  
  const servoNames = ["Head", "Shoulders", "Biceps", "Elbow", "Wrist", "Fingers"];

  const handleChange = (index: number, value: number) => {
    // Update current servo positions
    const newPositions = [...servoPositions];
    newPositions[index] = value;
    setServoPositions(newPositions);
    
    // Update mode data for current mode
    setModeData(prev => ({
      ...prev,
      [mode]: newPositions
    }));
    
    // Send real-time feedback to ESP32
    sendServoCommand(index, value);
  };

  const sendServoCommand = async (servoIndex: number, angle: number) => {
    try {
      const response = await fetch(`http://192.168.4.1/servo?servo=${servoIndex}&angle=${angle}&mode=${mode}`, {
        method: 'GET'
      });
      console.log(`Servo ${servoIndex} (${servoNames[servoIndex]}) moved to ${angle}°`);
    } catch (error) {
      console.log(`Failed to send servo command: ${servoIndex} to ${angle}°`);
    }
  };

  const startLoop = () => {
    if (isLooping) {
      // Stop loop
      if (loopInterval) {
        clearInterval(loopInterval);
        setLoopInterval(null);
      }
      setIsLooping(false);
    } else {
      // Start loop from current positions
      setIsLooping(true);
      let loopStep = 0;
      const basePositions = [...servoPositions]; // Store the starting positions
      
      const interval = setInterval(() => {
        // Move all servos in a continuous loop starting from base positions
        setServoPositions(prev => {
          const newPositions = basePositions.map((baseAngle, index) => {
            // Create a smooth wave pattern around the base angle
            const waveOffset = Math.sin(loopStep * 0.05 + index * 0.5) * 20;
            const newAngle = Math.max(0, Math.min(180, Math.round(baseAngle + waveOffset)));
            sendServoCommand(index, newAngle);
            return newAngle;
          });
          
          // Update mode data
          setModeData(prevModeData => ({
            ...prevModeData,
            [mode]: newPositions
          }));
          
          loopStep++;
          return newPositions;
        });
      }, 150); // 150ms interval for smoother movement
      setLoopInterval(interval);
    }
  };

  const saveAngles = async () => {
    try {
      const response = await fetch(`http://192.168.4.1/save?mode=${mode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ angles: servoPositions, mode })
      });
      console.log(`Saved angles for mode ${mode}:`, servoPositions);
      alert(`Angles saved for Mode ${mode}!`);
    } catch (error) {
      console.log(`Failed to save angles for mode ${mode}`);
      alert("Failed to save angles!");
    }
  };

  const handleModeChange = (newMode: number) => {
    // Save current mode data before switching
    setModeData(prev => ({
      ...prev,
      [mode]: servoPositions
    }));
    
    // Switch to new mode
    setMode(newMode);
    
    // Load servo positions for the new mode
    const newPositions = modeData[newMode];
    setServoPositions(newPositions);
    
    // Send servo commands to ESP32 for the new mode
    newPositions.forEach((angle, index) => {
      sendServoCommand(index, angle);
    });
    
    console.log(`Switched to Mode ${newMode}, loaded positions:`, newPositions);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.headerContainer}>
        <Image
          source={require("../assets/images/logo.jpg")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>BEN V1 - Servo Control</Text>
      </View>

      {/* Mode Selection */}
      <View style={styles.modeContainer}>
        <Text style={styles.modeTitle}>Servo Control Modes</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 1 && styles.modeActive]}
            onPress={() => handleModeChange(1)}
          >
            <Text style={styles.modeText}>Mode 1</Text>
            <Text style={styles.modeDesc}>Left Hand</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 2 && styles.modeActive]}
            onPress={() => handleModeChange(2)}
          >
            <Text style={styles.modeText}>Mode 2</Text>
            <Text style={styles.modeDesc}>Right Hand</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 3 && styles.modeActive]}
            onPress={() => handleModeChange(3)}
          >
            <Text style={styles.modeText}>Mode 3</Text>
            <Text style={styles.modeDesc}>Left & Right Signal Pass</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Robot Image */}
      <View style={styles.imageContainer}>
        <Image
          source={require("../assets/images/robot2.jpg")}
          style={styles.robotImage}
          resizeMode="contain"
        />
      </View>

      {/* Servo Sliders */}
      {servoPositions.map((val, i) => (
        <View key={i} style={styles.sliderRow}>
          <Text style={styles.label}>{servoNames[i]}</Text>
          <Slider
            style={{ flex: 1 }}
            minimumValue={0}
            maximumValue={180}
            step={1}
            value={servoPositions[i]}
            onValueChange={(v: number) => handleChange(i, v)}
            minimumTrackTintColor="cyan"
          />
          <Text style={styles.label}>{servoPositions[i]}°</Text>
        </View>
      ))}

      {/* Bottom Buttons */}
      <TouchableOpacity style={styles.saveBtn} onPress={saveAngles}>
        <Text style={styles.saveText}>Save Angles</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.loopBtn, isLooping && styles.loopActive]} 
        onPress={startLoop}
      >
        <Text style={styles.saveText}>
          {isLooping ? "Stop Loop" : "Start Loop"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  scrollContent: {
    paddingBottom: 100, // Add padding to prevent overlap with tabs
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 15,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.3)',
  },
  backText: {
    color: "cyan",
    fontSize: 14,
    fontWeight: "bold",
  },
  headerContainer: {
    alignItems: "center",
    marginTop: 80,
    marginBottom: 20,
  },
  logo: {
    width: 50,
    height: 50,
    marginBottom: 10,
  },
  title: { 
    fontSize: 20, 
    color: "white", 
    textAlign: "center", 
    fontWeight: "bold" 
  },
  modeContainer: {
    marginVertical: 20,
    paddingHorizontal: 20,
  },
  modeTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  row: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginBottom: 15,
  },
  modeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderWidth: 2,
    borderColor: "#666666",
    flex: 1,
    marginHorizontal: 5,
    alignItems: "center",
  },
  modeActive: { 
    borderColor: "#00FFFF",
    backgroundColor: "rgba(0, 255, 255, 0.1)",
    shadowColor: "#00FFFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 3,
  },
  modeText: { 
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  modeDesc: {
    color: "#00FFFF",
    fontSize: 10,
    textAlign: "center",
    marginTop: 2,
  },
  imageContainer: {
    alignItems: "center",
    marginVertical: 20,
    marginBottom: 25,
  },
  robotImage: {
    width: 150,
    height: 200,
    borderRadius: 10,
  },
  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
    marginHorizontal: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 10,
  },
  label: { 
    color: "white", 
    width: 80, 
    textAlign: "center", 
    fontSize: 14,
    fontWeight: "bold",
  },
  saveBtn: {
    backgroundColor: "orange",
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  loopBtn: {
    backgroundColor: "limegreen",
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  loopActive: {
    backgroundColor: "red",
  },
  saveText: { 
    color: "white", 
    fontSize: 16,
    fontWeight: "bold",
  },
});
