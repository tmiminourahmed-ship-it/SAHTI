import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image,
  KeyboardAvoidingView, Platform, Dimensions, ScrollView, Animated,
  Modal, Pressable
} from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import axios from 'axios';

const { height, width } = Dimensions.get('window');

const Register = () => {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', street: '',
    city: '', postalCode: '', country: '', password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const shakeAnimation = useRef(new Animated.Value(0)).current;
  const step1TranslateX = useRef(new Animated.Value(0)).current;
  const step2TranslateX = useRef(new Animated.Value(width)).current;

  const validateField = (field, value) => {
    let error = '';
    switch (field) {
      case 'email':
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Email invalide';
        break;
      case 'phone':
        if (!/^\d{8}$/.test(value)) error = '8 chiffres requis';
        break;
      case 'postalCode':
        if (!/^\d{4}$/.test(value)) error = '4 chiffres requis';
        break;
      case 'password':
        if (value.length < 5) error = '5+ caractères requis';
        break;
      default:
        if (!value.trim()) error = 'Ce champ est requis';
    }
    setErrors(prev => ({ ...prev, [field]: error }));
    return !error;
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true })
    ]).start();
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (touched[field]) validateField(field, value);
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, form[field]);
  };

  const validateStep = (step) => {
    const fields = step === 1
      ? ['name', 'email', 'phone', 'street']
      : ['city', 'postalCode', 'country', 'password'];

    const newTouched = {};
    fields.forEach(field => { newTouched[field] = true });
    setTouched(prev => ({ ...prev, ...newTouched }));

    return fields.every(field => validateField(field, form[field]));
  };

  const goToNextStep = () => {
    if (!validateStep(1)) {
      shake();
      return;
    }
    Animated.parallel([
      Animated.timing(step1TranslateX, { toValue: -width, duration: 400, useNativeDriver: true }),
      Animated.timing(step2TranslateX, { toValue: 0, duration: 400, useNativeDriver: true })
    ]).start(() => setCurrentStep(2));
  };

  const goToPreviousStep = () => {
    Animated.parallel([
      Animated.timing(step1TranslateX, { toValue: 0, duration: 400, useNativeDriver: true }),
      Animated.timing(step2TranslateX, { toValue: width, duration: 400, useNativeDriver: true })
    ]).start(() => setCurrentStep(1));
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) {
      shake();
      return;
    }

    try {
      const response = await axios.post('http://192.168.1.100:5000/api/users/register', form);
      
      setModalMessage('Inscription réussie ');
      setShowSuccessModal(true);
      
      setTimeout(() => {
        setShowSuccessModal(false);
        router.push('/auth_client/loginc');
      }, 3000);
      
    } catch (error) {
      setModalMessage(error.response?.data?.message || 'Erreur serveur. Veuillez réessayer plus tard.');
      setShowErrorModal(true);
      shake();
    }
  };

  const renderInput = (field, icon, placeholder, options = {}) => {
    const isError = !!errors[field];
    const wasTouched = !!touched[field];
    return (
      <Animated.View
        style={[styles.inputContainer, isError && wasTouched && styles.inputError, isError && wasTouched && { transform: [{ translateX: shakeAnimation }] }]}
      >
        <MaterialCommunityIcons name={icon} size={24} color={isError && wasTouched ? '#ff4444' : '#0a4a3a'} style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#999"
          value={form[field]}
          onChangeText={(text) => handleChange(field, text)}
          onBlur={() => handleBlur(field)}
          {...options}
        />
        {field === 'password' && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialCommunityIcons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#888" />
          </TouchableOpacity>
        )}
        {isError && wasTouched && <Text style={styles.errorText}>{errors[field]}</Text>}
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#0a4a3a", "#0d8a6a"]} style={styles.topContainer}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
      </LinearGradient>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.bottomContainer}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.pageTitle}>S'inscrire</Text> 
          <View style={{ paddingTop: 30 }}>
            <Animated.View style={[styles.stepContainer, { transform: [{ translateX: step1TranslateX }] }]}>
              {renderInput('name', 'account-outline', 'Nom complet', { autoCapitalize: 'words' })}
              {renderInput('email', 'email-outline', 'Adresse email', { keyboardType: 'email-address', autoCapitalize: 'none' })}
              {renderInput('phone', 'phone-outline', 'Téléphone', { keyboardType: 'phone-pad', maxLength: 8 })}
              {renderInput('street', 'home-outline', 'Rue')}
              <TouchableOpacity style={styles.nextButton} onPress={goToNextStep}>
                <Text style={styles.buttonText}>Continuer</Text>
              </TouchableOpacity>
            </Animated.View>
             
            <Animated.View style={[styles.stepContainer, { position: 'absolute', top: 0, width: '100%', transform: [{ translateX: step2TranslateX }] }]}>
               <View style={{ paddingTop: 30 }} /> 
              {renderInput('city', 'city', 'Ville')}
              {renderInput('postalCode', 'mailbox', 'Code postal', { keyboardType: 'number-pad', maxLength: 4 })}
              {renderInput('country', 'earth', 'Pays')}
              {renderInput('password', 'lock-outline', 'Mot de passe', { secureTextEntry: !showPassword })}

              <View style={styles.buttonsContainer}>
                <TouchableOpacity style={[styles.actionButton, styles.backButton]} onPress={goToPreviousStep}>
                  <Text style={[styles.buttonText, { color: '#0a4a3a' }]}>Retour</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.registerButton]} onPress={handleSubmit}>
                  <Text style={styles.buttonText}>S'INSCRIRE</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.loginContainer}>
                <Text style={styles.loginText}>Déjà un compte ? </Text>
                <TouchableOpacity onPress={() => router.push('/auth_client/loginc')}>
                  <Text style={styles.loginLink}>Se connecter</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal de succès */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showSuccessModal}
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <BlurView intensity={50} tint="dark" style={styles.blurView}>
          <View style={styles.centeredView}>
            <View style={styles.successModalView}>
              <MaterialCommunityIcons name="check-circle" size={60} color="#4BB543" />
              <Text style={styles.modalTitle}>Succès!</Text>
              <Text style={styles.modalText}>{modalMessage}</Text>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Modal d'erreur */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showErrorModal}
        onRequestClose={() => setShowErrorModal(false)}
      >
        <BlurView intensity={50} tint="dark" style={styles.blurView}>
          <View style={styles.centeredView}>
            <View style={styles.errorModalView}>
              <MaterialCommunityIcons name="alert-circle" size={60} color="#FF4444" />
              <Text style={styles.modalTitle}>Erreur</Text>
              <Text style={styles.modalText}>{modalMessage}</Text>
              <Pressable
                style={[styles.modalButton, { backgroundColor: '#FF4444' }]}
                onPress={() => setShowErrorModal(false)}
              >
                <Text style={styles.buttonText}>OK</Text>
              </Pressable>
            </View>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  topContainer: { height: height * 0.3, justifyContent: 'center', alignItems: 'center', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  logo: { width: 250, height: 250, tintColor: '#FFF' },
  bottomContainer: { flex: 1, backgroundColor: '#FFF', paddingHorizontal: 20 },
  scrollContent: { paddingBottom: 20 },
  pageTitle: { fontSize: 26, fontWeight: 'bold', color: '#0a4a3a', textAlign: 'left', marginTop: 20},
  stepContainer: { width: '100%' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#ccc', marginBottom: 25, paddingBottom: 8 },
  inputError: { borderBottomColor: '#ff4444' },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 40, fontSize: 16, color: '#333' },
  errorText: { color: '#ff4444', fontSize: 12, marginTop: -18, marginLeft: 34 },
  nextButton: { backgroundColor: '#0d8a6a', height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  buttonsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  actionButton: { height: 50, flex: 1, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  backButton: { backgroundColor: '#fff', borderColor: '#0a4a3a', borderWidth: 1, marginRight: 10 },
  registerButton: { backgroundColor: '#0d8a6a', marginLeft: 10 },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  loginContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  loginText: { color: '#666', fontSize: 14 },
  loginLink: { color: '#0d8a6a', fontSize: 14, fontWeight: 'bold' },
  // Styles pour les modals
  blurView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: width * 0.8,
  },
  errorModalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: width * 0.8,
  },
  modalTitle: {
    marginTop: 15,
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalText: {
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 16,
  },
  modalButton: {
    borderRadius: 8,
    padding: 12,
    elevation: 2,
    width: '100%',
    alignItems: 'center',
  },
});

export default Register;