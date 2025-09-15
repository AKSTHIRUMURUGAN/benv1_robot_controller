import { router } from "expo-router";
import React from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function RobotParts() {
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
        <Text style={styles.title}>BEN V1 - Robot Parts</Text>
      </View>
      
      {/* Robot Image with Annotations */}
      <View style={styles.imageContainer}>
        <Image
          source={require("../assets/images/robot2.jpg")}
          style={styles.robotImage}
          resizeMode="contain"
        />
        
        {/* Annotations */}
        <View style={styles.annotations}>
          {/* Head Annotation */}
          <View style={[styles.annotation, styles.headAnnotation]}>
            <View style={styles.line} />
            <Text style={styles.annotationText}>HEAD</Text>
          </View>
          
          {/* Shoulders Annotation */}
          <View style={[styles.annotation, styles.shoulderAnnotation]}>
            <View style={styles.line} />
            <Text style={styles.annotationText}>SHOULDERS</Text>
          </View>
          
          {/* Biceps Annotation */}
          <View style={[styles.annotation, styles.bicepAnnotation]}>
            <View style={styles.line} />
            <Text style={styles.annotationText}>BICEPS</Text>
          </View>
          
          {/* Elbow Annotation */}
          <View style={[styles.annotation, styles.elbowAnnotation]}>
            <View style={styles.line} />
            <Text style={styles.annotationText}>ELBOW</Text>
          </View>
          
          {/* Wrist Annotation */}
          <View style={[styles.annotation, styles.wristAnnotation]}>
            <View style={styles.line} />
            <Text style={styles.annotationText}>WRIST</Text>
          </View>
          
          {/* Fingers Annotation */}
          <View style={[styles.annotation, styles.fingersAnnotation]}>
            <View style={styles.line} />
            <Text style={styles.annotationText}>FINGERS</Text>
          </View>
        </View>
      </View>

      {/* Parts Description */}
      <View style={styles.descriptionContainer}>
        <Text style={styles.sectionTitle}>Robot Components</Text>
        
        <View style={styles.partItem}>
          <Text style={styles.partTitle}>🤖 HEAD</Text>
          <Text style={styles.partDescription}>
            Contains LED lights for eyes and basic processing unit. Houses the main control system with visual indicators for status and communication.
          </Text>
        </View>

        <View style={styles.partItem}>
          <Text style={styles.partTitle}>🦾 LEFT HAND</Text>
          <Text style={styles.partDescription}>
            Left arm with 5 servo motors: Shoulders, Biceps, Elbow, Wrist, and Fingers. Provides precise movement for grasping and manipulation tasks.
          </Text>
        </View>

        <View style={styles.partItem}>
          <Text style={styles.partTitle}>🦾 RIGHT HAND</Text>
          <Text style={styles.partDescription}>
            Right arm with 5 servo motors: Shoulders, Biceps, Elbow, Wrist, and Fingers. Provides precise movement for grasping and manipulation tasks.
          </Text>
        </View>

        <View style={styles.partItem}>
          <Text style={styles.partTitle}>🎯 SERVO MOTORS</Text>
          <Text style={styles.partDescription}>
            Six servo motors control different parts: Head rotation, Shoulders movement, Biceps flex, Elbow bend, Wrist rotation, and Finger grasp.
          </Text>
        </View>

        <View style={styles.partItem}>
          <Text style={styles.partTitle}>⚡ POWER SYSTEM</Text>
          <Text style={styles.partDescription}>
            Battery pack and power management system. Provides energy for all motors, sensors, and electronic components.
          </Text>
        </View>

        <View style={styles.partItem}>
          <Text style={styles.partTitle}>📡 COMMUNICATION</Text>
          <Text style={styles.partDescription}>
            WiFi and Bluetooth modules for remote control and data transmission. Enables real-time communication with control devices.
          </Text>
        </View>
      </View>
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
    fontSize: 24,
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
  imageContainer: {
    position: "relative",
    alignItems: "center",
    marginBottom: 30,
  },
  robotImage: {
    width: 200,
    height: 300,
  },
  annotations: {
    position: "absolute",
    width: 200,
    height: 300,
  },
  annotation: {
    position: "absolute",
    alignItems: "center",
  },
  line: {
    width: 2,
    height: 20,
    backgroundColor: "cyan",
    marginBottom: 5,
  },
  annotationText: {
    color: "cyan",
    fontSize: 12,
    fontWeight: "bold",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  headAnnotation: {
    top: 20,
    left: 90,
  },
  shoulderAnnotation: {
    top: 60,
    left: 30,
  },
  bicepAnnotation: {
    top: 100,
    left: 20,
  },
  elbowAnnotation: {
    top: 140,
    left: 15,
  },
  wristAnnotation: {
    top: 180,
    left: 10,
  },
  fingersAnnotation: {
    top: 220,
    left: 5,
  },
  descriptionContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    color: "white",
    marginBottom: 20,
    textAlign: "center",
    fontWeight: "bold",
  },
  partItem: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: "#111",
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "cyan",
  },
  partTitle: {
    fontSize: 16,
    color: "cyan",
    fontWeight: "bold",
    marginBottom: 8,
  },
  partDescription: {
    fontSize: 14,
    color: "white",
    lineHeight: 20,
  },
});
