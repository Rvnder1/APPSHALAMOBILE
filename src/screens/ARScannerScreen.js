// src/screens/ARScannerScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scanImage } from '../services/arApi';
import { getLearningObjectData } from '../services/arStorage';
import { getLearningObject } from '../services/arApi';

const COLORS = {
  background: '#0a0e28',
  white: '#fff',
  accent: '#00D9FF',
};

const getResponsiveSize = (size, windowWidth, isTablet) => {
  if (isTablet) return (windowWidth / 1024) * size;
  else return (windowWidth / 640) * size;
};

const ARScannerScreen = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);

  const device = useCameraDevice('back');
  const camera = useRef(null);

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  // Request camera permission
  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'granted');
    })();
  }, []);

  // Handle QR code scanning
  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: async (codes) => {
      if (isScanning || codes.length === 0) return;
      
      setIsScanning(true);
      const qrData = codes[0].value;
      
      // Parse QR data (assuming format: "project:learningObject")
      const [project, learningObject] = qrData.split(':');
      
      if (project && learningObject) {
        await loadAndNavigateToAR(project, learningObject);
      } else {
        Alert.alert('Invalid QR Code', 'QR code format not recognized');
        setIsScanning(false);
      }
    },
  });

  // Capture image and scan for marker/word
  const captureAndScan = async () => {
    if (!camera.current || isScanning) return;

    try {
      setIsScanning(true);

      const photo = await camera.current.takePhoto({
        flash: flashEnabled ? 'on' : 'off',
        qualityPrioritization: 'balanced',
      });

      // Read image as base64
      const base64 = await RNFS.readFile(photo.path, 'base64');
      const imageData = `data:image/jpeg;base64,${base64}`;

      // Scan image
      const scanResult = await scanImage(imageData);

      if (scanResult.success) {
        await loadAndNavigateToAR(
          scanResult.projectName,
          scanResult.learningObjectName
        );
      } else {
        Alert.alert('Not Found', 'No marker or word detected in image');
        setIsScanning(false);
      }
    } catch (error) {
      console.error('captureAndScan error:', error);
      Alert.alert('Error', 'Failed to scan image');
      setIsScanning(false);
    }
  };

  // Load model and navigate to AR viewer
  const loadAndNavigateToAR = async (project, learningObject) => {
    try {
      const data = await getLearningObjectData(project, learningObject, getLearningObject);

      navigation.navigate('ARViewer', {
        modelUrl: data.modelUrl,
        modelTitle: data.title,
        project,
        learningObject,
      });

      setIsScanning(false);
    } catch (error) {
      console.error('loadAndNavigateToAR error:', error);
      Alert.alert('Error', 'Failed to load 3D model');
      setIsScanning(false);
    }
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Icon name="camera-off" size={64} color={COLORS.accent} />
          <Text style={styles.permissionText}>Camera permission required</Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={async () => {
              const status = await Camera.requestCameraPermission();
              setHasPermission(status === 'granted');
            }}
          >
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
        codeScanner={codeScanner}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={isScanning}
        >
          <Icon name="arrow-left" size={24} color={COLORS.white} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Scan Marker or QR Code</Text>

        <TouchableOpacity
          style={styles.flashButton}
          onPress={() => setFlashEnabled(!flashEnabled)}
          disabled={isScanning}
        >
          <Icon
            name={flashEnabled ? 'flashlight' : 'flashlight-off'}
            size={24}
            color={COLORS.white}
          />
        </TouchableOpacity>
      </View>

      {/* Scan Frame */}
      <View style={styles.scanFrame}>
        <View style={[styles.corner, styles.topLeft]} />
        <View style={[styles.corner, styles.topRight]} />
        <View style={[styles.corner, styles.bottomLeft]} />
        <View style={[styles.corner, styles.bottomRight]} />
      </View>

      {/* Instructions */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructions}>
          Point camera at AR marker, word, or QR code
        </Text>
      </View>

      {/* Capture Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.captureButton, isScanning && styles.captureButtonDisabled]}
          onPress={captureAndScan}
          disabled={isScanning}
          activeOpacity={0.8}
        >
          {isScanning ? (
            <ActivityIndicator size="large" color={COLORS.white} />
          ) : (
            <Icon name="camera" size={40} color={COLORS.white} />
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(10, 14, 40, 0.8)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  flashButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    position: 'absolute',
    top: '35%',
    left: '15%',
    width: '70%',
    height: '30%',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: COLORS.accent,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  instructionsContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  instructions: {
    color: COLORS.white,
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(10, 14, 40, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  captureButtonDisabled: {
    opacity: 0.6,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: COLORS.white,
    fontSize: 18,
    marginTop: 20,
    marginBottom: 30,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  permissionButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ARScannerScreen;
