import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ImageBackground, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [animation] = useState(new Animated.Value(0));
  const [buttonScale] = useState(new Animated.Value(1));

  useEffect(() => {
    Animated.parallel([
      Animated.spring(animation, {
        toValue: 1,
        tension: 30,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(buttonScale, {
            toValue: 1.02,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(buttonScale, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();
  }, []);

  const headerTranslateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [-50, 0],
  });

  return (
    <ImageBackground 
      source={require('../../assets/images/logo.png')}
      style={styles.background}
      blurRadius={5}
    >
      <LinearGradient
        colors={['#0a4a3a', '#0d8a6a']}
        style={styles.overlay}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.View style={[styles.header, { transform: [{ translateY: headerTranslateY }] }]}>
          <Text style={styles.title}>.SAHTI.</Text>
          <Text style={styles.subtitle}>Ordonnance ultra rapide</Text>
        </Animated.View>

        <View style={styles.buttonsContainer}>
          {/* Bouton Patient Premium */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={styles.buttonContainer}
              onPress={() => router.push('/auth_client/loginc')}
              activeOpacity={0.9}
            >
              <BlurView intensity={30} tint="light" style={styles.blurContainer}>
                <LinearGradient
                  colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.05)']}
                  style={styles.button}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                >
                  <View style={styles.buttonIconContainer}>
                    <MaterialIcons name="medical-services" size={32} color="white" />
                    <View style={styles.buttonGlow} />
                  </View>
                  <Text style={styles.buttonText}>Patient</Text>
                  <Text style={styles.buttonSubtext}>Suivi médical premium</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>
          </Animated.View>

          {/* Bouton Livreur Premium */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={styles.buttonContainer}
              onPress={() => router.push('/auth_Livreur/loginL')}
              activeOpacity={0.9}
            >
              <BlurView intensity={30} tint="light" style={styles.blurContainer}>
                <LinearGradient
                  colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.05)']}
                  style={styles.button}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                >
                  <View style={styles.buttonIconContainer}>
                    <FontAwesome5 name="shipping-fast" size={28} color="white" />
                    <View style={styles.buttonGlow} />
                  </View>
                  <Text style={styles.buttonText}>Livreur</Text>
                  <Text style={styles.buttonSubtext}>Livraison express</Text>
                </LinearGradient>
              </BlurView>
            </TouchableOpacity>
          </Animated.View>
        </View>

        
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    padding: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 85, // Réduit
  },
  title: {
    fontSize: 36, // Réduit
    fontWeight: '800',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8, // Réduit
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 6,
  },
  subtitle: {
    fontSize: 14, // Réduit
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 350, // Réduit
    alignItems: 'center',
  // Réduit
  },
  buttonContainer: {
    width: width * 0.7, // Réduit (70% de la largeur)
    height: 120, // Réduit
    borderRadius: 50,
    marginBottom: 40, // Réduit
    overflow: 'hidden',
  },
  blurContainer: {
    flex: 1,
    borderRadius: 100,
    overflow: 'hidden',
  },
  button: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20, // Réduit
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  buttonIconContainer: {
    position: 'relative',
    marginBottom: 10, // Réduit
  },
  buttonGlow: {
    position: 'absolute',
    width: 50, // Réduit
    height: 50, // Réduit
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.15)',
    top: -8, // Ajusté
    left: -8, // Ajusté
  },
  buttonText: {
    fontSize: 18, // Réduit
    fontWeight: '700',
    color: 'white',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4, // Réduit
  },
  buttonSubtext: {
    fontSize: 12, // Réduit
    color: 'rgba(255,255,255,0.8)',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  
});