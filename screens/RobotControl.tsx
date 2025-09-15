import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import * as Network from "expo-network";
import React, { useEffect, useState, useCallback } from "react";
import { AppState } from 'react-native';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
export default function RobotControl() {
  const [wifiConnected, setWifiConnected] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [isSendingCommand, setIsSendingCommand] = useState(false);
  const [eyeState, setEyeState] = useState(0);
  
  const toggleEyes = async () => {
    const newState = eyeState === 0 ? 1 : 0;
    setEyeState(newState);
    
    if (!wifiConnected) {
      console.log('Eye state changed locally (no WiFi):', newState);
      return;
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    try {
      const response = await fetch(`http://192.168.4.1/eyes?state=${newState}`, {
        method: 'GET',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      console.log(`Eyes set to: ${newState}`);
    } catch (error) {
      setWifiConnected(false); // Update WiFi status to disconnected
      // Continue with local state change
    }
  };

  // Function to check WiFi status
  const checkWifi = useCallback(async () => {
    try {
      const state = await Network.getNetworkStateAsync();
      const isConnected = !!state.isConnected && state.type === "WIFI";
      setWifiConnected(isConnected);
      return isConnected;
    } catch (error) {
      console.error('Error checking WiFi:', error);
      setWifiConnected(false);
      return false;
    }
  }, []);

  // Check WiFi status on component mount and when app comes to foreground
  useEffect(() => {
    // Initial check
    checkWifi();
    
    // Set up interval to check WiFi status periodically
    const intervalId = setInterval(checkWifi, 5000); // Check every 5 seconds
    
    // Set up app state change listener
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        checkWifi();
      }
    });
    
    // Clean up
    return () => {
      clearInterval(intervalId);
      subscription.remove();
    };
  }, [checkWifi]);


  const sendCommand = async (cmd: string) => {
    if (!wifiConnected) {
      alert("❌ No WiFi connection!");
      return;
    }
    
    try {
      const response = await fetch(`http://192.168.4.1/${cmd}?speed=${speed}`, {
        method: 'GET'
      });
      console.log(`Sent command: ${cmd} with speed: ${speed}`);
    } catch (error) {
      console.log(`Failed to send command: ${cmd}`);
    }
  };

  const handleButtonPress = (cmd: string) => {
    setActiveButton(cmd);
    setIsSendingCommand(true);
    sendCommand(cmd);
  };

  const handleButtonRelease = () => {
    setActiveButton(null);
    setIsSendingCommand(false);
    sendCommand("stop");
  };

  return (
     <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.headerContainer}>
        <Image
          source={require("../assets/images/logo.jpg")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>BEN V1 - RC Control</Text>
      </View>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        {/* WiFi Status */}
        <View style={styles.statusItem}>
          <Ionicons
            name={wifiConnected ? 'wifi' : 'wifi-outline'}
            size={24}
            color={wifiConnected ? "#00FF00" : "#FF0000"}
          />
          <Text style={[styles.statusText, { color: wifiConnected ? "#00FF00" : "#FF0000" }]}>
            {wifiConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>

        {/* Eyes Control */}
        <View style={styles.eyeControlContainer}>
          <TouchableOpacity 
            style={[styles.eyesButton, { 
              backgroundColor: eyeState === 1 ? 'rgba(0, 255, 0, 0.2)' : 'rgba(255, 0, 0, 0.2)' 
            }]}
            onPress={toggleEyes}
          >
            <Ionicons
              name="eye"
              size={24}
              color={eyeState === 1 ? "#00FF00" : "#FF0000"}
            />
            <Text style={[styles.eyesLabel, { color: eyeState === 1 ? "#00FF00" : "#FF0000" }]}>
              {eyeState === 1 ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
          {!wifiConnected && (
            <Text style={styles.offlineText}>Offline</Text>
          )}
        </View>
      </View>

      {/* Active Button Display */}
      {activeButton && (
        <View style={styles.activeButtonDisplay}>
          <Text style={styles.activeButtonText}>
            Active: {activeButton.toUpperCase()}
          </Text>
        </View>
      )}

      {/* Robot Image */}
      <Image
        source={require("../assets/images/robot1.jpg")}
        style={styles.robot}
      />

      {/* RC Control Buttons */}
      <View style={styles.controls}>
        <Text style={styles.rcLabel}>RC Control</Text>
        
        <TouchableOpacity
          style={[styles.neonBtn, activeButton === "forward" && styles.neonBtnActive]}
          onPressIn={() => handleButtonPress("forward")}
          onPressOut={handleButtonRelease}
        >
          <Ionicons name="arrow-up" size={24} color="#00FFFF" />
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.neonBtn, activeButton === "left" && styles.neonBtnActive]}
            onPressIn={() => handleButtonPress("left")}
            onPressOut={handleButtonRelease}
          >
            <Ionicons name="arrow-back" size={24} color="#00FFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.neonBtn, activeButton === "stop" && styles.neonBtnActive]}
            onPressIn={() => handleButtonPress("stop")}
            onPressOut={handleButtonRelease}
          >
            <Ionicons name="stop" size={24} color="#00FFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.neonBtn, activeButton === "right" && styles.neonBtnActive]}
            onPressIn={() => handleButtonPress("right")}
            onPressOut={handleButtonRelease}
          >
            <Ionicons name="arrow-forward" size={24} color="#00FFFF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.neonBtn, activeButton === "backward" && styles.neonBtnActive]}
          onPressIn={() => handleButtonPress("backward")}
          onPressOut={handleButtonRelease}
        >
          <Ionicons name="arrow-down" size={24} color="#00FFFF" />
        </TouchableOpacity>
      </View>

      {/* Speed Control */}
      <View style={styles.speedContainer}>
        <Text style={styles.speedLabel}>Speed Control - Values (0-100)</Text>
        <View style={styles.speedSliderContainer}>
          <Text style={styles.speedValue}>{speed}</Text>
          <Slider
            style={{ flex: 1, marginHorizontal: 15 }}
            minimumValue={0}
            maximumValue={100}
            step={1}
            value={speed}
            onValueChange={setSpeed}
            minimumTrackTintColor="#00FFFF"
            maximumTrackTintColor="#333333"
          />
        </View>
      </View>

      {/* Bottom Buttons */}
      <View style={styles.bottomButtonsContainer}>
        <TouchableOpacity style={styles.bottomBtn}>
          <Text style={styles.bottomText}>Handshake</Text>
        </TouchableOpacity>
        {/* <TouchableOpacity style={styles.bottomBtn}>
          <Text style={styles.bottomText}>Servos</Text>
        </TouchableOpacity> */}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  scrollContent: {
    alignItems: "center",
    paddingBottom: 100, // Add padding to prevent overlap with tabs
  },
  container: { 
    flex: 1, 
    backgroundColor: "#000",
  },
  headerContainer: {
    display: "flex",
    flexDirection: "row",
    marginTop: 40,
    marginBottom: 20,
  },
  logo: {
    width: 30,
    height: 30,
    marginBottom: 10,
    marginLeft: 10
  },
  title: { fontSize: 20, color: "white", fontWeight: "bold" },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '90%',
    marginVertical: 15,
    padding: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 30, 30, 0.7)',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  eyesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#666666',
    gap: 8,
  },
  eyeControlContainer: {
    alignItems: 'center',
  },
  eyesLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  offlineText: {
    color: '#FF4444',
    fontSize: 10,
    marginTop: 2,
    fontStyle: 'italic'
  },
  activeButtonDisplay: {
    backgroundColor: "rgba(0, 255, 255, 0.2)",
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  activeButtonText: {
    color: "cyan",
    fontSize: 16,
    fontWeight: "bold",
  },
  robot: { 
    width: 120, 
    height: 180, 
    marginBottom: 15 
  },
  controls: { 
    alignItems: "center",
    marginBottom: 15,
  },
  rcLabel: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  row: { 
    flexDirection: "row", 
    gap: 20, 
    marginVertical: 8 
  },
  neonBtn: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 20,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#00FFFF",
    minWidth: 60,
    alignItems: "center",
    shadowColor: "#00FFFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  neonBtnActive: {
    backgroundColor: "rgba(0, 255, 255, 0.2)",
    borderColor: "#FFFFFF",
    shadowOpacity: 0.8,
    shadowRadius: 15,
    transform: [{ scale: 1.1 }],
  },
  speedContainer: {
    alignItems: "center",
    width: "90%",
    marginVertical: 15,
    paddingHorizontal: 20,
  },
  speedLabel: {
    color: "white",
    fontSize: 16,
    marginBottom: 10,
    fontWeight: "bold",
  },
  speedSliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  speedValue: {
    color: "#00FFFF",
    fontSize: 18,
    fontWeight: "bold",
    minWidth: 40,
    textAlign: "center",
  },
  bottomButtonsContainer: {
    flexDirection: "row",
    gap: 15,
    marginTop: 20,
    marginBottom: 20,
  },
  bottomBtn: {
    backgroundColor: "orange",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 100,
    alignItems: "center",
  },
  bottomText: { 
    color: "white", 
    fontSize: 16,
    fontWeight: "bold",
  },
});
