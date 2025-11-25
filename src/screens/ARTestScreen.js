// src/screens/ARTestScreen.js
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  Linking,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';

const ARTestScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);

  const TEST_MODEL_URL = 'https://modelviewer.dev/shared-assets/models/Astronaut.glb';

  // Handle navigation state changes (for Intent URLs)
  const handleNavigationStateChange = (navState) => {
    const { url } = navState;
    
    if (url && url.startsWith('intent://')) {
      Linking.canOpenURL(url)
        .then((supported) => {
          if (supported) {
            return Linking.openURL(url);
          } else {
            Alert.alert(
              'AR Not Available',
              'Your device does not support AR. Install Google ARCore from Play Store.',
              [
                {
                  text: 'Install ARCore',
                  onPress: () => {
                    Linking.openURL('https://play.google.com/store/apps/details?id=com.google.ar.core');
                  },
                },
                { text: 'Cancel', style: 'cancel' },
              ]
            );
          }
        })
        .catch((err) => {
          console.error('Error opening AR:', err);
        });
      
      return false;
    }
    
    return true;
  };

  const handleShouldStartLoadWithRequest = (request) => {
    const { url } = request;
    
    if (url.startsWith('intent://')) {
      handleNavigationStateChange({ url });
      return false;
    }
    
    return true;
  };

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <script type="module" src="https://unpkg.com/@google/model-viewer@4.1.0/dist/model-viewer.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0a0e28; overflow: hidden; }
    model-viewer {
      width: 100vw;
      height: 100vh;
      --poster-color: transparent;
      --progress-bar-color: #00D9FF;
    }
    .ar-button {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #00D9FF, #0099cc);
      color: white;
      padding: 16px 32px;
      border: none;
      border-radius: 50px;
      font-size: 18px;
      font-weight: bold;
      box-shadow: 0 4px 20px rgba(0, 217, 255, 0.4);
    }
  </style>
</head>
<body>
  <model-viewer
    src="${TEST_MODEL_URL}"
    camera-controls
    auto-rotate
    ar
    ar-modes="scene-viewer webxr quick-look"
    ar-scale="auto"
  >
    <button slot="ar-button" class="ar-button">📱 View in AR</button>
  </model-viewer>
</body>
</html>
  `;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>AR Test</Text>
      </View>

      <WebView
        source={{ html }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={handleNavigationStateChange}
        onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
        style={styles.webView}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        mixedContentMode="always"
      />

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#00D9FF" />
          <Text style={styles.loadingText}>Loading 3D Model...</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e28',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#0a0e28',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  backText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  webView: {
    flex: 1,
  },
  loading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0e28',
  },
  loadingText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
});

export default ARTestScreen;
