import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Modal, TextInput
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import CustomAlert from './components/CustomAlert';

const API_BASE_URL = 'http://192.168.1.100:5000'; // Changez selon votre IP

const LivreurDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [livreur, setLivreur] = useState(null);
  const [activeTab, setActiveTab] = useState('available'); // 'available' ou 'my-orders'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [alert, setAlert] = useState({ visible: false, type: 'info', title: '', message: '', onConfirm: null, onCancel: null });
  const router = useRouter();

  useEffect(() => {
    loadLivreurData();
    fetchOrders();
  }, []);

  const loadLivreurData = async () => {
    try {
      const livreurData = await AsyncStorage.getItem('livreurData');
      if (livreurData) {
        setLivreur(JSON.parse(livreurData));
      }
    } catch (err) {
      console.error('Erreur chargement données livreur:', err);
    }
  };

  const getToken = async () => {
    return await AsyncStorage.getItem('livreurToken');
  };

  const fetchOrders = async () => {
    try {
      const token = await getToken();
      if (!token) {
        router.push('/auth_Livreur/loginL');
        return;
      }

      const [availableRes, myOrdersRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/livreurs/orders/available`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_BASE_URL}/api/livreurs/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setOrders(availableRes.data);
      setMyOrders(myOrdersRes.data);
    } catch (err) {
      console.error('Erreur chargement commandes:', err);
      if (err.response?.status === 401) {
        router.push('/auth_Livreur/loginL');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const handleAcceptOrder = async (orderId) => {
    setAlert({
      visible: true,
      type: 'info',
      title: 'Accepter la commande',
      message: 'Voulez-vous accepter cette commande ?',
      onConfirm: async () => {
        setAlert({ ...alert, visible: false });
        try {
          const token = await getToken();
          const res = await axios.patch(
            `${API_BASE_URL}/api/livreurs/orders/${orderId}/accept`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setAlert({
            visible: true,
            type: 'success',
            title: 'Succès',
            message: res.data.message,
            onConfirm: () => {
              setAlert({ ...alert, visible: false });
              fetchOrders();
            }
          });
        } catch (err) {
          setAlert({
            visible: true,
            type: 'error',
            title: 'Erreur',
            message: err.response?.data?.message || 'Erreur lors de l\'acceptation',
            onConfirm: () => setAlert({ ...alert, visible: false })
          });
        }
      },
      onCancel: () => setAlert({ ...alert, visible: false })
    });
  };

  const handleConfirmDelivery = async (orderId) => {
    setAlert({
      visible: true,
      type: 'warning',
      title: 'Confirmer la livraison',
      message: 'Avez-vous livré cette commande au client ?',
      onConfirm: async () => {
        setAlert({ ...alert, visible: false });
        try {
          const token = await getToken();
          const res = await axios.patch(
            `${API_BASE_URL}/api/livreurs/orders/${orderId}/deliver`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setAlert({
            visible: true,
            type: 'success',
            title: 'Livraison confirmée',
            message: res.data.message,
            onConfirm: () => {
              setAlert({ ...alert, visible: false });
              fetchOrders();
            }
          });
        } catch (err) {
          setAlert({
            visible: true,
            type: 'error',
            title: 'Erreur',
            message: err.response?.data?.message || 'Erreur lors de la confirmation',
            onConfirm: () => setAlert({ ...alert, visible: false })
          });
        }
      },
      onCancel: () => setAlert({ ...alert, visible: false })
    });
  };

  const askAI = async () => {
    if (!aiQuestion.trim()) return;

    try {
      // Utilisation d'une API AI gratuite (Hugging Face Inference API)
      const response = await axios.post(
        'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
        {
          inputs: {
            past_user_inputs: [],
            generated_responses: [],
            text: aiQuestion
          }
        },
        {
          headers: {
            'Authorization': 'Bearer hf_your_token_here', // Remplacez par votre token gratuit
            'Content-Type': 'application/json'
          }
        }
      );

      // Pour une réponse simple sans API externe, on peut utiliser une logique basique
      const simpleResponse = generateSimpleAIResponse(aiQuestion);
      setAiResponse(simpleResponse);
    } catch (err) {
      // Fallback vers une réponse simple
      const simpleResponse = generateSimpleAIResponse(aiQuestion);
      setAiResponse(simpleResponse);
    }
  };

  const generateSimpleAIResponse = (question) => {
    const lowerQ = question.toLowerCase();
    if (lowerQ.includes('bonjour') || lowerQ.includes('salut')) {
      return 'Bonjour ! Je suis votre assistant livreur. Comment puis-je vous aider ?';
    }
    if (lowerQ.includes('commande') || lowerQ.includes('livraison')) {
      return 'Pour accepter une commande, appuyez sur le bouton "Accepter". Pour confirmer une livraison, appuyez sur "Confirmer la livraison".';
    }
    if (lowerQ.includes('adresse') || lowerQ.includes('où')) {
      return 'Les adresses des pharmacies et des clients sont affichées dans les détails de chaque commande.';
    }
    return 'Je suis là pour vous aider avec vos livraisons. Vous pouvez me poser des questions sur les commandes, les adresses, ou le processus de livraison.';
  };

  const handleLogout = async () => {
    setAlert({
      visible: true,
      type: 'warning',
      title: 'Déconnexion',
      message: 'Voulez-vous vous déconnecter ?',
      onConfirm: async () => {
        await AsyncStorage.removeItem('livreurToken');
        await AsyncStorage.removeItem('livreurData');
        setAlert({ ...alert, visible: false });
        router.push('/auth_Livreur/loginL');
      },
      onCancel: () => setAlert({ ...alert, visible: false })
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Validée': return '#4CAF50';
      case 'Préparée': return '#2196F3';
      case 'En livraison': return '#FF9800';
      case 'Livrée': return '#9C27B0';
      default: return '#757575';
    }
  };

  const renderOrderCard = (order, isMyOrder = false) => (
    <View key={order._id} style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
          <Text style={styles.statusText}>{order.status}</Text>
        </View>
        <Text style={styles.orderDate}>
          {new Date(order.createdAt).toLocaleDateString('fr-FR')}
        </Text>
      </View>

      <View style={styles.orderInfo}>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="pharmacy" size={20} color="#0a4a3a" />
          <Text style={styles.infoText}>
            {order.pharmacyId?.pharmacieNom || 'Pharmacie'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="map-marker" size={20} color="#0a4a3a" />
          <Text style={styles.infoText} numberOfLines={1}>
            {order.pharmacyId?.pharmacieAdresse || 'Adresse non disponible'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="account" size={20} color="#0a4a3a" />
          <Text style={styles.infoText}>
            {order.userId?.name || order.contactName || 'Client'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="phone" size={20} color="#0a4a3a" />
          <Text style={styles.infoText}>
            {order.userId?.phone || order.contactPhone || 'N/A'}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.detailsButton}
        onPress={() => setSelectedOrder(order)}
      >
        <Text style={styles.detailsButtonText}>Voir détails</Text>
      </TouchableOpacity>

      {!isMyOrder && order.status === 'Validée' && (
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAcceptOrder(order._id)}
        >
          <MaterialCommunityIcons name="check-circle" size={20} color="#FFF" />
          <Text style={styles.acceptButtonText}>Accepter</Text>
        </TouchableOpacity>
      )}

      {isMyOrder && order.status === 'En livraison' && (
        <TouchableOpacity
          style={styles.deliverButton}
          onPress={() => handleConfirmDelivery(order._id)}
        >
          <MaterialCommunityIcons name="truck-delivery" size={20} color="#FFF" />
          <Text style={styles.deliverButtonText}>Confirmer la livraison</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0d8a6a" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a4a3a', '#0d8a6a']} style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Bonjour {livreur?.name || 'Livreur'}</Text>
            <Text style={styles.headerSubtitle}>
              {livreur?.totalDeliveries || 0} livraisons effectuées
            </Text>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'available' && styles.activeTab]}
          onPress={() => setActiveTab('available')}
        >
          <Text style={[styles.tabText, activeTab === 'available' && styles.activeTabText]}>
            Disponibles ({orders.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'my-orders' && styles.activeTab]}
          onPress={() => setActiveTab('my-orders')}
        >
          <Text style={[styles.tabText, activeTab === 'my-orders' && styles.activeTabText]}>
            Mes commandes ({myOrders.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'available' ? (
          orders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="package-variant" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Aucune commande disponible</Text>
            </View>
          ) : (
            orders.map(order => renderOrderCard(order, false))
          )
        ) : (
          myOrders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="package-variant" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Aucune commande en cours</Text>
            </View>
          ) : (
            myOrders.map(order => renderOrderCard(order, true))
          )
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.aiButton}
        onPress={() => setShowAIAssistant(true)}
      >
        <MaterialCommunityIcons name="robot" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Modal Détails Commande */}
      <Modal
        visible={selectedOrder !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedOrder(null)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Détails de la commande</Text>
              <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            {selectedOrder && (
              <ScrollView>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Pharmacie</Text>
                  <Text style={styles.detailValue}>
                    {selectedOrder.pharmacyId?.pharmacieNom || 'N/A'}
                  </Text>
                  <Text style={styles.detailValue}>
                    {selectedOrder.pharmacyId?.pharmacieAdresse || 'N/A'}
                  </Text>
                  <Text style={styles.detailValue}>
                    Tel: {selectedOrder.pharmacyId?.pharmacieTel || 'N/A'}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Client</Text>
                  <Text style={styles.detailValue}>
                    {selectedOrder.userId?.name || selectedOrder.contactName || 'N/A'}
                  </Text>
                  <Text style={styles.detailValue}>
                    {selectedOrder.userId?.email || selectedOrder.contactEmail || 'N/A'}
                  </Text>
                  <Text style={styles.detailValue}>
                    Tel: {selectedOrder.userId?.phone || selectedOrder.contactPhone || 'N/A'}
                  </Text>
                  <Text style={styles.detailValue}>
                    {selectedOrder.userId?.adresse || selectedOrder.userId?.address?.street || 'N/A'}
                  </Text>
                </View>
                {selectedOrder.medicaments && selectedOrder.medicaments.length > 0 && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Médicaments</Text>
                    {selectedOrder.medicaments.map((med, idx) => (
                      <Text key={idx} style={styles.detailValue}>• {med}</Text>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal Assistant AI */}
      <Modal
        visible={showAIAssistant}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAIAssistant(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assistant Livreur</Text>
              <TouchableOpacity onPress={() => setShowAIAssistant(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.aiChatContainer}>
              {aiResponse ? (
                <View style={styles.aiResponse}>
                  <Text style={styles.aiResponseText}>{aiResponse}</Text>
                </View>
              ) : (
                <Text style={styles.aiPlaceholder}>
                  Posez-moi une question sur vos livraisons...
                </Text>
              )}
            </ScrollView>
            <View style={styles.aiInputContainer}>
              <TextInput
                style={styles.aiInput}
                placeholder="Votre question..."
                value={aiQuestion}
                onChangeText={setAiQuestion}
                multiline
              />
              <TouchableOpacity style={styles.aiSendButton} onPress={askAI}>
                <MaterialCommunityIcons name="send" size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Alert */}
      <CustomAlert
        visible={alert.visible}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onConfirm={alert.onConfirm}
        onCancel={alert.onCancel}
        confirmText={alert.type === 'success' ? 'OK' : 'Confirmer'}
        cancelText="Annuler"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF'
  },
  loadingText: {
    marginTop: 10,
    color: '#666'
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFF',
    fontSize: 14,
    opacity: 0.9,
    marginTop: 4,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#0d8a6a',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
  },
  activeTabText: {
    color: '#0d8a6a',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  orderCard: {
    backgroundColor: '#FFF',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  orderDate: {
    fontSize: 12,
    color: '#666',
  },
  orderInfo: {
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  detailsButton: {
    backgroundColor: '#E3F2FD',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  detailsButtonText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  acceptButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  deliverButton: {
    backgroundColor: '#FF9800',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  deliverButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 10,
    color: '#999',
    fontSize: 16,
  },
  aiButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0d8a6a',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  detailSection: {
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0a4a3a',
    marginBottom: 8,
  },
  detailValue: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  aiChatContainer: {
    maxHeight: 300,
    marginBottom: 10,
  },
  aiResponse: {
    backgroundColor: '#E3F2FD',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  aiResponseText: {
    color: '#333',
    fontSize: 14,
  },
  aiPlaceholder: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  aiInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 10,
  },
  aiInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  aiSendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0d8a6a',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LivreurDashboard;

