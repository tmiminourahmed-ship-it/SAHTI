import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Dimensions, ScrollView, Alert, ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import axios from 'axios';

const { height } = Dimensions.get('window');
const API_BASE_URL = 'http://192.168.1.100:5000'; // Changez selon votre IP

const RegisterL = () => {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    vehicleType: 'Moto',
    licensePlate: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const vehicleTypes = ['Moto', 'Voiture', 'Vélo', 'Autre'];

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (form.password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/livreurs/register`, form);
      
      Alert.alert('Succès', 'Inscription réussie !', [
        { text: 'OK', onPress: () => router.push('/auth_Livreur/loginL') }
      ]);
    } catch (error) {
      Alert.alert(
        'Erreur',
        error.response?.data?.message || 'Erreur serveur. Veuillez réessayer plus tard.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a4a3a', '#0d8a6a']} style={styles.topContainer}>
        <MaterialCommunityIcons name="truck-delivery" size={80} color="#FFF" />
        <Text style={styles.logoText}>INSCRIPTION LIVREUR</Text>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.bottomContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.pageTitle}>Créer un compte</Text>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="account-outline" size={24} color="#0a4a3a" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Nom complet"
              placeholderTextColor="#999"
              value={form.name}
              onChangeText={(text) => setForm({ ...form, name: text })}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="email-outline" size={24} color="#0a4a3a" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Adresse email"
              placeholderTextColor="#999"
              value={form.email}
              onChangeText={(text) => setForm({ ...form, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="phone-outline" size={24} color="#0a4a3a" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Téléphone"
              placeholderTextColor="#999"
              value={form.phone}
              onChangeText={(text) => setForm({ ...form, phone: text })}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="lock-outline" size={24} color="#0a4a3a" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
              value={form.password}
              onChangeText={(text) => setForm({ ...form, password: text })}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <MaterialCommunityIcons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#888"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="car" size={24} color="#0a4a3a" style={styles.icon} />
            <View style={styles.vehicleTypeContainer}>
              {vehicleTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.vehicleTypeButton,
                    form.vehicleType === type && styles.vehicleTypeButtonActive
                  ]}
                  onPress={() => setForm({ ...form, vehicleType: type })}
                >
                  <Text
                    style={[
                      styles.vehicleTypeText,
                      form.vehicleType === type && styles.vehicleTypeTextActive
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <MaterialCommunityIcons name="card-text-outline" size={24} color="#0a4a3a" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Plaque d'immatriculation (optionnel)"
              placeholderTextColor="#999"
              value={form.licensePlate}
              onChangeText={(text) => setForm({ ...form, licensePlate: text })}
              autoCapitalize="characters"
            />
          </View>

          <TouchableOpacity
            style={[styles.registerButton, loading && styles.registerButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>S'INSCRIRE</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Déjà un compte ? </Text>
            <TouchableOpacity onPress={() => router.push('/auth_Livreur/loginL')}>
              <Text style={styles.loginLink}>Se connecter</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  topContainer: {
    height: height * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  logoText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
  },
  bottomContainer: { flex: 1, backgroundColor: '#FFF', paddingHorizontal: 30 },
  scrollContent: { paddingVertical: 20, flexGrow: 1 },
  pageTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0a4a3a',
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 20,
    paddingBottom: 10,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 40, color: '#333', fontSize: 16 },
  vehicleTypeContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehicleTypeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#FFF',
  },
  vehicleTypeButtonActive: {
    backgroundColor: '#0d8a6a',
    borderColor: '#0d8a6a',
  },
  vehicleTypeText: {
    fontSize: 12,
    color: '#666',
  },
  vehicleTypeTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  registerButton: {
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
  registerButtonDisabled: {
    opacity: 0.6,
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  loginContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  loginText: { color: '#666', fontSize: 14 },
  loginLink: { color: '#0d8a6a', fontSize: 14, fontWeight: 'bold' },
});

export default RegisterL;
