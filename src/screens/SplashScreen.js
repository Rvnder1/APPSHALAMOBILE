import React, { useEffect, useRef } from 'react';
import { StyleSheet, StatusBar, Animated } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

// Import logo as a React component!
import Logo from '../../assets/logo.svg';

const SplashScreen = ({ navigation }) => {
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 4000);

    return () => clearTimeout(timer);
  }, [navigation, opacityAnim, scaleAnim]);

  return (
    <LinearGradient colors={['#0d1440', '#04071a']} style={styles.container}>
      <StatusBar barStyle="light-content" hidden />
      <Animated.View style={{ opacity: opacityAnim, transform: [{ scale: scaleAnim }] }}>
        <Logo width={300} height={300} />
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0e28',
  },
});

export default SplashScreen;
