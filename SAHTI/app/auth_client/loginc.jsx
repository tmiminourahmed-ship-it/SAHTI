import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image,
  KeyboardAvoidingView, Platform, Dimensions, ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const { height } = Dimensions.get('window');

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://192.168.1.100:5000/api/users/login', { email, password });
      alert(res.data.message);
      await AsyncStorage.setItem('token', res.data.token);
       router.push('/ListePhrmacie/ListePhrmacie');


    } catch (err) {
      alert(err.response?.data?.message || 'Erreur serveur');
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a4a3a', '#0d8a6a']} style={styles.topContainer}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
      </LinearGradient>

      {/* Le KeyboardAvoidingView englobe titre + formulaire */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.bottomContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} // Ajuste si besoin
      >
        {/* Titre fixe */}
        <View style={styles.titleWrapper}>
          <Text style={styles.formTitle}>Connexion</Text>
        </View>

        {/* ScrollView prend le reste de l'espace */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons name="email-outline" size={24} color="#0a4a3a" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Adresse email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputContainer}>
              <MaterialCommunityIcons name="lock-outline" size={24} color="#0a4a3a" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                returnKeyType="done"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#888" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.buttonText}>SE CONNECTER</Text>
            </TouchableOpacity>

            <View style={styles.separator}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>OU</Text>
              <View style={styles.separatorLine} />
            </View>

            <TouchableOpacity style={styles.googleButton} onPress={() => alert("Connexion Google non activée")}>
              <FontAwesome name="google" size={24} color="#DB4437" />
              <Text style={styles.googleText}>Continuer avec Google</Text>
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Pas de compte ? </Text>
              <TouchableOpacity onPress={() => router.push('/auth_client/registerc')}>
                <Text style={styles.registerLink}>S'inscrire</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  topContainer: {
    height: height * 0.35,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  logo: { width: 250, height: 250, tintColor: '#FFF' },
  bottomContainer: { flex: 1, backgroundColor: '#FFF', paddingHorizontal: 30 },

  titleWrapper: {
    height: 80,
    justifyContent: 'center',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0a4a3a',
  },

  scrollContent: {
    paddingVertical: 20,
    flexGrow: 1,
  },
  formContainer: { paddingTop: 10 },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 25,
    paddingBottom: 10,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 40, color: '#333', fontSize: 16 },
  forgotPassword: { alignSelf: 'flex-end', marginTop: -15, marginBottom: 25 },
  forgotText: { color: '#0d8a6a', fontSize: 14 },
  loginButton: {
    backgroundColor: '#0d8a6a',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#0a4a3a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  separator: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
  separatorLine: { flex: 1, height: 1, backgroundColor: '#e0e0e0' },
  separatorText: { paddingHorizontal: 10, color: '#999', fontSize: 14 },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 20,
  },
  googleText: { marginLeft: 10, fontSize: 16, color: '#333' },
  registerContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 1 },

  registerText: { color: '#666', fontSize: 14 },
  registerLink: { color: '#0d8a6a', fontSize: 14, fontWeight: 'bold' },
});

export default Login;
