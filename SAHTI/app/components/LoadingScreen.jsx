import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Text, Animated, Easing } from 'react-native';

const LoadingScreen = () => {
    // Animation values
    const floatAnim = new Animated.Value(0);
    const pulseAnim = new Animated.Value(0);
    const rotateAnim = new Animated.Value(0);
    const particleAnim = new Animated.Value(0);

    // Particle positions
    const particles = Array.from({ length: 8 }).map((_, i) => ({
        angle: (i * 45) * (Math.PI / 180),
        radius: 100,  // Légèrement réduit
        anim: new Animated.Value(0)
    }));

    useEffect(() => {
        // Floating animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, {
                    toValue: 1,
                    duration: 2500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true
                }),
                Animated.timing(floatAnim, {
                    toValue: 0,
                    duration: 2500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true
                })
            ])
        ).start();

        // Pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true
                }),
                Animated.timing(pulseAnim, {
                    toValue: 0,
                    duration: 1500,
                    useNativeDriver: true
                })
            ])
        ).start();

        // Rotation animation
        Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 8000,
                easing: Easing.linear,
                useNativeDriver: true
            })
        ).start();

        // Particle animation
        particles.forEach(particle => {
            Animated.loop(
                Animated.sequence([
                    Animated.delay(Math.random() * 1000),
                    Animated.timing(particle.anim, {
                        toValue: 1,
                        duration: 1500,
                        easing: Easing.inOut(Easing.quad),
                        useNativeDriver: true
                    }),
                    Animated.timing(particle.anim, {
                        toValue: 0,
                        duration: 1500,
                        easing: Easing.inOut(Easing.quad),
                        useNativeDriver: true
                    })
                ])
            ).start();
        });
    }, []);

    return (
        <LinearGradient
            colors={['#0a4a3a', '#0d8a6a']}
            style={styles.container}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            {/* Floating particles */}
            {particles.map((particle, index) => {
                const scale = particle.anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1.2]
                });

                const x = Math.cos(particle.angle) * particle.radius;
                const y = Math.sin(particle.angle) * particle.radius;

                return (
                    <Animated.View
                        key={index}
                        style={[
                            styles.particle,
                            {
                                transform: [
                                    { translateX: x },
                                    { translateY: y },
                                    { scale },
                                    {
                                        rotate: rotateAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ['0deg', '360deg']
                                        })
                                    }
                                ],
                                opacity: particle.anim
                            }
                        ]}
                    />
                );
            })}

            {/* Main content */}
            <View style={styles.contentWrapper}>
                {/* Logo with floating and pulse animation */}
                <Animated.View style={[
                    styles.logoContainer,
                    {
                        transform: [
                            {
                                translateY: floatAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, -20]  // Réduit de -25 à -20
                                })
                            },
                            {
                                scale: pulseAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [1, 1.03]  // Réduit de 1.05 à 1.03
                                })
                            }
                        ]
                    }
                ]}>
                    <Image
                        source={require('../../assets/images/logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </Animated.View>

                {/* Animated tagline - Texte plus petit mais animations conservées */}
                <Animated.View style={[
                    styles.taglineContainer,
                    {
                        opacity: pulseAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.8, 1]
                        })
                    }
                ]}>
                    <Text style={styles.tagline}>  </Text>
                    
                    {/* Loading dots - Animations conservées mais taille réduite */}
                    <View style={styles.dotsContainer}>
                        {[...Array(3)].map((_, i) => (
                            <Animated.View 
                                key={i}
                                style={[
                                    styles.dot,
                                    {
                                        transform: [
                                            {
                                                translateY: floatAnim.interpolate({
                                                    inputRange: [0, 0.5, 1],
                                                    outputRange: [0, -10, 0]  // Réduit de -12 à -10
                                                })
                                            },
                                            {
                                                scale: pulseAnim.interpolate({
                                                    inputRange: [0, 0.5, 1],
                                                    outputRange: [1, 1.2, 1]  // Réduit de 1.3 à 1.2
                                                })
                                            }
                                        ]
                                    }
                                ]}
                            />
                        ))}
                    </View>
                </Animated.View>
            </View>

            {/* Footer - Texte plus petit mais animation conservée */}
            <Animated.Text style={[
                styles.footerText,
                {
                    opacity: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.5, 0.8]
                    })
                }
            ]}>
             
            </Animated.Text>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    contentWrapper: {
        alignItems: 'center',
        zIndex: 2,
    },
    logoContainer: {
        marginBottom: 30,  // Réduit de 40 à 30
    },
    logo: {
        width: 390,  // Réduit de 380 à 300
        height: 390,
        tintColor: 'white',
    },
    taglineContainer: {
        alignItems: 'center',
        marginTop: 15,  // Réduit de 20 à 15
    },
    tagline: {
        fontSize: 18,  // Réduit de 22 à 18
        color: 'rgba(255,255,255,0.95)',
        fontWeight: '400',  // Plus léger
        letterSpacing: 0.8,  // Réduit
        marginBottom: 20,
        textAlign: 'center',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    dot: {
        width: 10,  // Réduit de 14 à 10
        height: 10,
        borderRadius: 5,
        backgroundColor: 'white',
        marginHorizontal: 8,  // Réduit de 10 à 8
    },
    particle: {
        position: 'absolute',
        width: 8,  // Réduit de 10 à 8
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.6)',
        zIndex: 1,
    },
    footerText: {
        position: 'absolute',
        bottom: 30,
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,  // Réduit de 14 à 12
        letterSpacing: 1,
    },
});

export default LoadingScreen;