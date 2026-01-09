import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    ScrollView,
    Dimensions,
    Modal,
    Alert,
    StatusBar,
    Animated,
    Easing
} from 'react-native';
import axios from 'axios';
import { Ionicons, MaterialIcons, FontAwesome5, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');
const API_BASE_URL = 'http://192.168.1.100:5000';

const PharmacyApp = () => {
    const [pharmacies, setPharmacies] = useState([]);
    const [filteredPharmacies, setFilteredPharmacies] = useState([]);
    const [selectedPharmacy, setSelectedPharmacy] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [sidebarVisible, setSidebarVisible] = useState(false);
    const [orderModalVisible, setOrderModalVisible] = useState(false);
    const [selectedPharmacyForOrder, setSelectedPharmacyForOrder] = useState(null);
    const [prescriptionImage, setPrescriptionImage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    // Animations
    const fadeAnim = useState(new Animated.Value(0))[0];
    const slideAnim = useState(new Animated.Value(50))[0];
    const rotateValue = useState(new Animated.Value(0))[0];
    const sidebarAnim = useState(new Animated.Value(-width))[0];

    useEffect(() => {
        fetchPharmacies();
        startAnimations();
    }, []);

    const toggleSidebar = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (sidebarVisible) {
            // Fermer le sidebar
            Animated.timing(sidebarAnim, {
                toValue: -width,
                duration: 300,
                useNativeDriver: true
            }).start(() => setSidebarVisible(false));
        } else {
            // Ouvrir le sidebar
            setSidebarVisible(true);
            Animated.timing(sidebarAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true
            }).start();
        }
    };

    const startAnimations = () => {
        // Header animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 800,
                easing: Easing.out(Easing.back(1.2)),
                useNativeDriver: true
            })
        ]).start();

        // Refresh icon animation
        Animated.loop(
            Animated.timing(rotateValue, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true
            })
        ).start();
    };

    const rotateInterpolate = rotateValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    const fetchPharmacies = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/admins/public`)
            setPharmacies(response.data);
            setFilteredPharmacies(response.data);

            // Success haptic feedback
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (error) {
            console.error('Erreur lors du chargement des pharmacies:', error);
            Alert.alert('Erreur', 'Impossible de charger les pharmacies. Vérifiez votre connexion.');

            // Error haptic feedback
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        fetchPharmacies();
    };

    const searchPharmacies = (query) => {
        setSearchQuery(query);
        if (query === '') {
            setFilteredPharmacies(pharmacies);
        } else {
            const filtered = pharmacies.filter(pharmacy =>
                pharmacy.pharmacieNom.toLowerCase().includes(query.toLowerCase()) ||
                pharmacy.pharmacieAdresse.toLowerCase().includes(query.toLowerCase()) ||
                pharmacy.adresse.toLowerCase().includes(query.toLowerCase()) ||
                (pharmacy.name && pharmacy.name.toLowerCase().includes(query.toLowerCase()))
            );
            setFilteredPharmacies(filtered);
        }
    };

    const fetchPharmacyDetails = async (id) => {
        try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const response = await axios.get(`${API_BASE_URL}/api/admins/public/${id}`);
            setSelectedPharmacy(response.data);
            setModalVisible(true);
        } catch (error) {
            console.error('Erreur lors du chargement des détails:', error);
            Alert.alert('Erreur', 'Impossible de charger les détails de la pharmacie.');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const handleMenuItemPress = (item) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        toggleSidebar();
        Alert.alert('Navigation', `Ouvrir: ${item}`);
        // Ici vous pouvez ajouter la navigation vers les différentes pages
    };

    const handleOrderPress = (pharmacy) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setSelectedPharmacyForOrder(pharmacy);
        setOrderModalVisible(true);
    };

    const pickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 1,
            });

            if (!result.canceled) {
                setPrescriptionImage(result.assets[0]);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        } catch (error) {
            console.error('Erreur lors de la sélection de l\'image:', error);
            Alert.alert('Erreur', 'Impossible de sélectionner l\'image');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const takePhoto = async () => {
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission requise', 'L\'accès à la caméra est nécessaire pour prendre une photo');
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 1,
            });

            if (!result.canceled) {
                setPrescriptionImage(result.assets[0]);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        } catch (error) {
            console.error('Erreur lors de la prise de photo:', error);
            Alert.alert('Erreur', 'Impossible de prendre la photo');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const sendOrder = async () => {
        if (!prescriptionImage || !selectedPharmacyForOrder) {
            Alert.alert('Erreur', 'Veuillez sélectionner une ordonnance');
            return;
        }

        try {
            setIsUploading(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

            // Tenter d'utiliser le flux AUTH (utilisateur connecté) pour lier l'ordre au user
            const userToken = await AsyncStorage.getItem('userToken');
            if (userToken) {
                // 1) Upload de l'ordonnance (auth requis)
                const uploadFd = new FormData();
                uploadFd.append('image', {
                    uri: prescriptionImage.uri,
                    type: 'image/jpeg',
                    name: 'prescription.jpg',
                });

                const prescriptionResponse = await axios.post(
                    `${API_BASE_URL}/api/ordonnances/upload`,
                    uploadFd,
                    {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                            Authorization: `Bearer ${userToken}`,
                        },
                        timeout: 15000,
                    }
                );

                const ordonnanceId = prescriptionResponse.data?.ordonnance?._id || prescriptionResponse.data?._id;

                if (!ordonnanceId) {
                    throw new Error("Impossible d'obtenir l'ID de l'ordonnance");
                }

                // 2) Création de la commande (auth requis, backend reliera req.user)
                const orderPayload = {
                    ordonnanceId,
                    pharmacyId: selectedPharmacyForOrder._id,
                };

                const orderResponse = await axios.post(
                    `${API_BASE_URL}/api/orders`,
                    orderPayload,
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${userToken}`,
                        },
                        timeout: 15000,
                    }
                );

                console.log('Commande créée (auth):', orderResponse.data);
            } else {
                // FALLBACK: Flux test sans auth (sauve champs contact)
                const formData = new FormData();
                formData.append('prescription', {
                    uri: prescriptionImage.uri,
                    type: 'image/jpeg',
                    name: 'prescription.jpg',
                });
                formData.append('pharmacyId', selectedPharmacyForOrder._id);
                formData.append('pharmacyName', selectedPharmacyForOrder.pharmacieNom);
                formData.append('pharmacyAddress', selectedPharmacyForOrder.pharmacieAdresse);

                const response = await axios.post(`${API_BASE_URL}/api/orders/test`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    timeout: 15000,
                });
                console.log('Réponse du serveur (test):', response.data);
            }

            Alert.alert(
                'Commande envoyée',
                `Votre ordonnance a été envoyée à ${selectedPharmacyForOrder.pharmacieNom}. Vous recevrez une confirmation par SMS.`,
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            setOrderModalVisible(false);
                            setPrescriptionImage(null);
                            setSelectedPharmacyForOrder(null);
                        }
                    }
                ]
            );

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (error) {
            console.error('Erreur lors de l\'envoi de la commande:', error);
            console.error('Status:', error.response?.status);
            console.error('Data:', error.response?.data);
            console.error('Headers:', error.response?.headers);
            
            let errorMessage = 'Impossible d\'envoyer la commande.';
            if (error.response?.data?.message) {
                errorMessage += ` ${error.response.data.message}`;
            } else if (error.message) {
                errorMessage += ` ${error.message}`;
            }
            
            Alert.alert('Erreur', errorMessage);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsUploading(false);
        }
    };

    const renderPharmacyItem = ({ item, index }) => {
        const cardAnim = new Animated.Value(0);

        // Animation d'entrée avec délai progressif
        setTimeout(() => {
            Animated.spring(cardAnim, {
                toValue: 1,
                tension: 60,
                friction: 7,
                useNativeDriver: true
            }).start();
        }, index * 100);

        const translateY = cardAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [50, 0]
        });

        const opacity = cardAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1]
        });

        return (
            <Animated.View style={[styles.pharmacyCard, { transform: [{ translateY }], opacity }]}>
                <TouchableOpacity
                    onPress={() => fetchPharmacyDetails(item._id)}
                    activeOpacity={0.7}
                >
                    <View style={styles.cardHeader}>
                        {item.image ? (
                            <Image
                                source={{ uri: `${API_BASE_URL}/uploads/${item.image}` }}
                                style={styles.pharmacyImage}
                            />
                        ) : (
                            <View style={[styles.pharmacyImage, styles.placeholderImage]}>
                                <MaterialIcons name="local-pharmacy" size={24} color="#0a4a3a" />
                            </View>
                        )}
                        <View style={styles.pharmacyInfo}>
                            <Text style={styles.pharmacyName}>{item.pharmacieNom}</Text>
                            <Text style={styles.pharmacyAddress}>{item.pharmacieAdresse}</Text>
                            <View style={styles.statusContainer}>
                                <View style={[
                                    styles.statusIndicator,
                                    { backgroundColor: item.isOpen ? '#0d8a6a' : '#c53030' }
                                ]} />
                                <Text style={[
                                    styles.statusText,
                                    { color: item.isOpen ? '#0d8a6a' : '#c53030' }
                                ]}>
                                    {item.isOpen ? 'Ouvert' : 'Fermé'}
                                </Text>
                            </View>
                        </View>
                        <MaterialIcons name="keyboard-arrow-right" size={24} color="#0a4a3a" />
                    </View>
                </TouchableOpacity>
                
                {/* Bouton Commander */}
                <TouchableOpacity
                    style={styles.orderButton}
                    onPress={() => handleOrderPress(item)}
                    activeOpacity={0.8}
                >
                    <MaterialIcons name="shopping-cart" size={20} color="#fff" />
                    <Text style={styles.orderButtonText}>Commander</Text>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const renderSchedule = (horaires) => {
        const days = [
            'lundi', 'mardi', 'mercredi', 'jeudi',
            'vendredi', 'samedi', 'dimanche'
        ];

        return days.map((day, index) => {
            const scheduleAnim = new Animated.Value(0);

            // Animation d'entrée avec délai progressif
            setTimeout(() => {
                Animated.timing(scheduleAnim, {
                    toValue: 1,
                    duration: 400,
                    delay: index * 80,
                    useNativeDriver: true
                }).start();
            }, 100);

            const translateX = scheduleAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-20, 0]
            });

            const opacity = scheduleAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1]
            });

            return (
                <Animated.View
                    key={day}
                    style={[styles.scheduleRow, { transform: [{ translateX }], opacity }]}
                >
                    <Text style={styles.scheduleDay}>{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
                    <Text style={styles.scheduleTime}>
                        {horaires && horaires[day]?.open && horaires[day]?.close
                            ? `${horaires[day].open} - ${horaires[day].close}`
                            : 'Fermé'
                        }
                    </Text>
                </Animated.View>
            );
        });
    };

    const ListEmptyComponent = () => (
        <View style={styles.emptyContainer}>
            <MaterialIcons name="local-pharmacy" size={60} color="#e2e8f0" />
            <Text style={styles.emptyText}>
                {searchQuery ? 'Aucune pharmacie trouvée' : 'Aucune pharmacie disponible'}
            </Text>
            {searchQuery && (
                <Text style={styles.emptySubText}>Essayez avec d'autres termes de recherche</Text>
            )}
        </View>
    );

    // Menu items pour le sidebar
    const menuItems = [
        { id: 1, title: 'Mon Profil', icon: 'person', color: '#0d8a6a' },
        { id: 2, title: 'Pharmacies Favorites', icon: 'heart', color: '#e53e3e' },
        { id: 3, title: 'Recherche Avancée', icon: 'search', color: '#3182ce' },
        { id: 4, title: 'Paramètres', icon: 'settings', color: '#718096' },
        { id: 5, title: 'Notifications', icon: 'notifications', color: '#d69e2e' },
        { id: 6, title: 'Aide & Support', icon: 'help-circle', color: '#805ad5' },
        { id: 7, title: 'Déconnexion', icon: 'log-out', color: '#4a5568' },
    ];

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                    <MaterialIcons name="local-pharmacy" size={60} color="#0d8a6a" />
                </Animated.View>
                <Text style={styles.loadingText}>Chargement des pharmacies...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor="#0a4a3a" barStyle="light-content" />

            {/* Sidebar Menu */}
            {sidebarVisible && (
                <TouchableOpacity 
                    style={styles.sidebarOverlay}
                    onPress={toggleSidebar}
                    activeOpacity={1}
                />
            )}
            
            <Animated.View 
                style={[
                    styles.sidebar,
                    { 
                        transform: [{ translateX: sidebarAnim }],
                        zIndex: sidebarVisible ? 100 : 0
                    }
                ]}
            >
                <View style={styles.sidebarHeader}>
                    <Image
                        source={require('../../assets/images/logo.png')}
                        style={styles.sidebarLogo}
                        resizeMode="contain"
                    />
                    <Text style={styles.sidebarTitle}>SAHTI</Text>
                    <Text style={styles.sidebarSubtitle}>Menu Principal</Text>
                </View>

                <ScrollView style={styles.sidebarContent}>
                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.menuItem}
                            onPress={() => handleMenuItemPress(item.title)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.menuIconContainer, { backgroundColor: item.color + '20' }]}>
                                <Ionicons name={item.icon} size={22} color={item.color} />
                            </View>
                            <Text style={styles.menuText}>{item.title}</Text>
                            <Ionicons name="chevron-forward" size={18} color="#a0aec0" />
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                <View style={styles.sidebarFooter}>
                    <Text style={styles.versionText}>Version 1.0.0</Text>
                </View>
            </Animated.View>

            {/* Header animé moderne et professionnel */}
            <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <View style={styles.headerBackground}>
                    {/* Effet de vague moderne avec dégradé */}
                    <View style={styles.waveContainer}>
                        <View style={styles.wave} />
                        <View style={[styles.wave, styles.wave2]} />
                    </View>
                    
                    {/* Contenu du header */}
                    <View style={styles.headerContent}>
                        {/* Bouton menu hamburger */}
                        <TouchableOpacity 
                            style={styles.menuButton}
                            onPress={toggleSidebar}
                        >
                            <Ionicons name="menu" size={28} color="#fff" />
                        </TouchableOpacity>
                        
                        <View style={styles.titleContainer}>
                            <Text style={styles.headerTitle}>SAHTI</Text>
                            <Text style={styles.headerSubtitle}>Vos pharmacies de garde</Text>
                        </View>
                        
                        <TouchableOpacity 
                            style={styles.refreshButton}
                            onPress={handleRefresh}
                        >
                            <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                                <Ionicons name="refresh" size={24} color="#fff" />
                            </Animated.View>
                        </TouchableOpacity>
                    </View>
                </View>
            </Animated.View>

            {/* Search Bar */}
            <Animated.View style={[styles.searchContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                <Ionicons name="search" size={20} color="#718096" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Rechercher une pharmacie, une ville..."
                    placeholderTextColor="#a0aec0"
                    value={searchQuery}
                    onChangeText={searchPharmacies}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => searchPharmacies('')}>
                        <Ionicons name="close-circle" size={20} color="#718096" />
                    </TouchableOpacity>
                )}
            </Animated.View>

            {/* Results Count */}
            {filteredPharmacies.length > 0 && (
                <Animated.View style={[styles.resultsContainer, { opacity: fadeAnim }]}>
                    <Text style={styles.resultsText}>
                        {filteredPharmacies.length} {filteredPharmacies.length === 1 ? 'pharmacie trouvée' : 'pharmacies trouvées'}
                    </Text>
                </Animated.View>
            )}

            {/* Pharmacy List */}
            <FlatList
                data={filteredPharmacies}
                renderItem={renderPharmacyItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={ListEmptyComponent}
                refreshing={refreshing}
                onRefresh={handleRefresh}
            />

            {/* Pharmacy Details Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        {selectedPharmacy && (
                            <ScrollView>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.modalTitle}>{selectedPharmacy.pharmacieNom}</Text>
                                    <TouchableOpacity
                                        style={styles.closeButton}
                                        onPress={() => {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                            setModalVisible(false);
                                        }}
                                    >
                                        <Ionicons name="close" size={24} color="#4a5568" />
                                    </TouchableOpacity>
                                </View>

                                {selectedPharmacy.image && (
                                    <Image
                                        source={{ uri: `${API_BASE_URL}/uploads/${selectedPharmacy.image}` }}
                                        style={styles.detailImage}
                                        resizeMode="cover"
                                    />
                                )}

                                <View style={styles.detailSection}>
                                    <View style={styles.sectionHeader}>
                                        <MaterialIcons name="info" size={22} color="#0a4a3a" />
                                        <Text style={styles.sectionTitle}>Informations</Text>
                                    </View>
                                    <View style={styles.infoItem}>
                                        <MaterialIcons name="location-on" size={20} color="#0d8a6a" />
                                        <Text style={styles.infoText}>{selectedPharmacy.pharmacieAdresse}</Text>
                                    </View>
                                    {selectedPharmacy.pharmacieTel && (
                                        <View style={styles.infoItem}>
                                            <MaterialIcons name="phone" size={20} color="#0d8a6a" />
                                            <Text style={styles.infoText}>{selectedPharmacy.pharmacieTel}</Text>
                                        </View>
                                    )}
                                    {selectedPharmacy.pharmacieLicence && (
                                        <View style={styles.infoItem}>
                                            <MaterialIcons name="badge" size={20} color="#0d8a6a" />
                                            <Text style={styles.infoText}>Licence: {selectedPharmacy.pharmacieLicence}</Text>
                                        </View>
                                    )}
                                    <View style={styles.infoItem}>
                                        <MaterialIcons name="access-time" size={20} color="#0d8a6a" />
                                        <Text style={[styles.infoText, { color: selectedPharmacy.isOpen ? '#0d8a6a' : '#c53030' }]}>
                                            {selectedPharmacy.isOpen ? 'Ouvert' : 'Fermé'} actuellement
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.detailSection}>
                                    <View style={styles.sectionHeader}>
                                        <MaterialIcons name="schedule" size={22} color="#0a4a3a" />
                                        <Text style={styles.sectionTitle}>Horaires d'ouverture</Text>
                                    </View>
                                    {renderSchedule(selectedPharmacy.horaires)}
                                </View>

                                {selectedPharmacy.location && (
                                    <View style={styles.detailSection}>
                                        <View style={styles.sectionHeader}>
                                            <MaterialIcons name="map" size={22} color="#0a4a3a" />
                                            <Text style={styles.sectionTitle}>Localisation</Text>
                                        </View>
                                        <View style={styles.infoItem}>
                                            <MaterialIcons name="my-location" size={20} color="#0d8a6a" />
                                            <Text style={styles.infoText}>
                                                Latitude: {selectedPharmacy.location.coordinates[1]},
                                                Longitude: {selectedPharmacy.location.coordinates[0]}
                                            </Text>
                                        </View>
                                    </View>
                                )}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Modal de commande et scan d'ordonnance */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={orderModalVisible}
                onRequestClose={() => setOrderModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Commander</Text>
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={() => {
                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    setOrderModalVisible(false);
                                    setPrescriptionImage(null);
                                    setSelectedPharmacyForOrder(null);
                                }}
                            >
                                <Ionicons name="close" size={24} color="#4a5568" />
                            </TouchableOpacity>
                        </View>

                        {selectedPharmacyForOrder && (
                            <View style={styles.orderInfo}>
                                <Text style={styles.orderPharmacyName}>
                                    Pharmacie: {selectedPharmacyForOrder.pharmacieNom}
                                </Text>
                                <Text style={styles.orderPharmacyAddress}>
                                    {selectedPharmacyForOrder.pharmacieAdresse}
                                </Text>
                            </View>
                        )}

                        <View style={styles.prescriptionSection}>
                            <Text style={styles.sectionTitle}>Ordonnance</Text>
                            {/* Champs contact supprimés (on utilise les infos du compte client) */}
                            
                            {prescriptionImage ? (
                                <View style={styles.prescriptionPreview}>
                                    <Image
                                        source={{ uri: prescriptionImage.uri }}
                                        style={styles.prescriptionImage}
                                        resizeMode="cover"
                                    />
                                    <TouchableOpacity
                                        style={styles.changeImageButton}
                                        onPress={() => setPrescriptionImage(null)}
                                    >
                                        <MaterialIcons name="edit" size={20} color="#0d8a6a" />
                                        <Text style={styles.changeImageText}>Changer</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <View style={styles.prescriptionPlaceholder}>
                                    <MaterialIcons name="description" size={60} color="#e2e8f0" />
                                    <Text style={styles.placeholderText}>
                                        Aucune ordonnance sélectionnée
                                    </Text>
                                </View>
                            )}

                            <View style={styles.imageButtons}>
                                <TouchableOpacity
                                    style={styles.imageButton}
                                    onPress={pickImage}
                                    activeOpacity={0.8}
                                >
                                    <MaterialIcons name="photo-library" size={24} color="#0d8a6a" />
                                    <Text style={styles.imageButtonText}>Galerie</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.imageButton}
                                    onPress={takePhoto}
                                    activeOpacity={0.8}
                                >
                                    <MaterialIcons name="camera-alt" size={24} color="#0d8a6a" />
                                    <Text style={styles.imageButtonText}>Caméra</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.sendButton,
                                (!prescriptionImage || isUploading) && styles.sendButtonDisabled
                            ]}
                            onPress={sendOrder}
                            disabled={!prescriptionImage || isUploading}
                            activeOpacity={0.8}
                        >
                            {isUploading ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <>
                                    <MaterialIcons name="send" size={20} color="#fff" />
                                    <Text style={styles.sendButtonText}>
                                        {isUploading ? 'Envoi en cours...' : 'Envoyer la commande'}
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f7fafc',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f7fafc',
    },
    loadingText: {
        marginTop: 20,
        fontSize: 16,
        color: '#4a5568',
        fontWeight: '500',
    },
    // Styles pour le sidebar
    sidebarOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 99,
    },
    sidebar: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: width * 0.8,
        height: '100%',
        backgroundColor: '#fff',
        zIndex: 100,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
    sidebarHeader: {
        backgroundColor: '#0a4a3a',
        padding: 20,
        paddingTop: 60,
        borderBottomRightRadius: 20,
    },
    sidebarLogo: {
        width: 60,
        height: 60,
        tintColor: '#fff',
        marginBottom: 10,
    },
    sidebarTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    sidebarSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    sidebarContent: {
        flex: 1,
        padding: 15,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    menuIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    menuText: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: '#2d3748',
    },
    sidebarFooter: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    versionText: {
        textAlign: 'center',
        color: '#a0aec0',
        fontSize: 12,
    },
    menuButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },
    header: {
        backgroundColor: '#0a4a3a',
        height: 160,
        overflow: 'hidden',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    headerBackground: {
        flex: 1,
        position: 'relative',
    },
    waveContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 40,
    },
    wave: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 30,
        backgroundColor: '#0d8a6a',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        opacity: 0.6,
    },
    wave2: {
        backgroundColor: '#0c6b52',
        height: 35,
        opacity: 0.4,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        zIndex: 1,
    },
    titleContainer: {
        flex: 1,
        marginHorizontal: 15,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 2,
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0.5, height: 0.5 },
        textShadowRadius: 1,
    },
    refreshButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        margin: 15,
        marginTop: -25,
        borderRadius: 15,
        paddingHorizontal: 15,
        elevation: 5,
        shadowColor: '#0a4a3a',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 5,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        zIndex: 2,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        height: 50,
        fontSize: 16,
        color: '#2d3748',
    },
    resultsContainer: {
        paddingHorizontal: 15,
        marginBottom: 10,
    },
    resultsText: {
        fontSize: 14,
        color: '#718096',
        fontStyle: 'italic',
    },
    listContainer: {
        padding: 15,
        paddingBottom: 30,
        flexGrow: 1,
    },
    pharmacyCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 15,
        padding: 15,
        elevation: 2,
        shadowColor: '#0a4a3a',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pharmacyImage: {
        width: 60,
        height: 60,
        borderRadius: 12,
        marginRight: 15,
        backgroundColor: '#f0fff4',
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#c6f6d5',
    },
    pharmacyInfo: {
        flex: 1,
    },
    pharmacyName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
        color: '#2d3748',
    },
    pharmacyAddress: {
        fontSize: 14,
        color: '#718096',
        marginBottom: 8,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 6,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        width: '90%',
        maxHeight: '85%',
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
        paddingBottom: 10,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        flex: 1,
        color: '#0a4a3a',
    },
    closeButton: {
        padding: 5,
    },
    detailImage: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    detailSection: {
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 8,
        color: '#0a4a3a',
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
        paddingLeft: 5,
    },
    infoText: {
        fontSize: 16,
        marginLeft: 12,
        color: '#4a5568',
        flex: 1,
    },
    scheduleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    scheduleDay: {
        fontSize: 16,
        fontWeight: '500',
        color: '#2d3748',
    },
    scheduleTime: {
        fontSize: 16,
        color: '#4a5568',
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 18,
        color: '#718096',
        marginTop: 10,
        textAlign: 'center',
    },
    emptySubText: {
        fontSize: 14,
        color: '#a0aec0',
        marginTop: 5,
        textAlign: 'center',
    },
    // Styles pour le bouton commander
    orderButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0d8a6a',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        marginTop: 15,
        elevation: 2,
        shadowColor: '#0d8a6a',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    orderButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    // Styles pour le modal de commande
    orderInfo: {
        backgroundColor: '#f0fff4',
        padding: 15,
        borderRadius: 12,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#0d8a6a',
    },
    orderPharmacyName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0a4a3a',
        marginBottom: 5,
    },
    orderPharmacyAddress: {
        fontSize: 14,
        color: '#4a5568',
    },
    prescriptionSection: {
        marginBottom: 20,
    },
    prescriptionPreview: {
        position: 'relative',
        marginBottom: 15,
    },
    prescriptionImage: {
        width: '100%',
        height: 200,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    changeImageButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    changeImageText: {
        marginLeft: 5,
        fontSize: 12,
        color: '#0d8a6a',
        fontWeight: '500',
    },
    prescriptionPlaceholder: {
        backgroundColor: '#f7fafc',
        borderWidth: 2,
        borderColor: '#e2e8f0',
        borderStyle: 'dashed',
        borderRadius: 12,
        padding: 40,
        alignItems: 'center',
        marginBottom: 15,
    },
    placeholderText: {
        fontSize: 16,
        color: '#a0aec0',
        marginTop: 10,
        textAlign: 'center',
    },
    imageButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    imageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0fff4',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#0d8a6a',
        flex: 0.45,
        justifyContent: 'center',
    },
    imageButtonText: {
        marginLeft: 8,
        fontSize: 14,
        color: '#0d8a6a',
        fontWeight: '500',
    },
    sendButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0d8a6a',
        paddingVertical: 15,
        borderRadius: 12,
        elevation: 3,
        shadowColor: '#0d8a6a',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    sendButtonDisabled: {
        backgroundColor: '#a0aec0',
        elevation: 0,
        shadowOpacity: 0,
    },
    sendButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});

export default PharmacyApp;