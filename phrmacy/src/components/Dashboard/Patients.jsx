import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import styled from 'styled-components';

const API_BASE_URL = 'http://localhost:5000';

const PatientsContainer = styled.div`
  padding: 24px;
`;

const PageTitle = styled.h2`
  color: #17313E;
  margin-bottom: 24px;
  font-size: 24px;
  font-weight: 600;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 18px;
  margin-bottom: 24px;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  border-left: 3px solid ${props => props.color || '#4CAF50'};
`;

const StatValue = styled.div`
  font-size: 28px;
  font-weight: 600;
  color: ${props => props.color || '#17313E'};
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: #718096;
`;

const PatientsList = styled.div`
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
`;

const PatientCard = styled.div`
  padding: 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
`;

const PatientInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const PatientAvatar = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 18px;
`;

const PatientDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const PatientName = styled.div`
  font-weight: 600;
  color: #17313E;
  font-size: 16px;
`;

const PatientContact = styled.div`
  font-size: 13px;
  color: #718096;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const OrdersCount = styled.div`
  background: #E6FFFA;
  color: #047857;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
`;

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    newThisMonth: 0
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${API_BASE_URL}/api/orders/pharmacy`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Extraire les patients uniques
      const uniquePatients = {};
      res.data.forEach(order => {
        const userId = order.userId?._id || order.userId;
        if (userId && !uniquePatients[userId]) {
          uniquePatients[userId] = {
            id: userId,
            name: order.userId?.name || order.contactName || 'Client anonyme',
            email: order.userId?.email || order.contactEmail || '—',
            phone: order.userId?.phone || order.contactPhone || '—',
            address: order.userId?.adresse || order.userId?.address?.street || '—',
            ordersCount: 0
          };
        }
        if (userId) {
          uniquePatients[userId].ordersCount++;
        }
      });

      const patientsList = Object.values(uniquePatients);
      setPatients(patientsList);
      setStats({
        total: patientsList.length,
        active: patientsList.filter(p => p.ordersCount > 1).length,
        newThisMonth: patientsList.length // Simplifié pour l'exemple
      });
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement patients:', err);
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return <PatientsContainer><PageTitle>Chargement...</PageTitle></PatientsContainer>;
  }

  return (
    <PatientsContainer>
      <PageTitle>Gestion des Patients</PageTitle>
      
      <StatsGrid>
        <StatCard color="#4CAF50">
          <StatValue color="#4CAF50">{stats.total}</StatValue>
          <StatLabel>Patients Totaux</StatLabel>
        </StatCard>
        <StatCard color="#4C51BF">
          <StatValue color="#4C51BF">{stats.active}</StatValue>
          <StatLabel>Patients Actifs</StatLabel>
        </StatCard>
        <StatCard color="#047857">
          <StatValue color="#047857">{stats.newThisMonth}</StatValue>
          <StatLabel>Nouveaux ce Mois</StatLabel>
        </StatCard>
      </StatsGrid>

      <PatientsList>
        <h3 style={{ marginBottom: '16px', color: '#17313E' }}>Liste des Patients</h3>
        {patients.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>
            Aucun patient trouvé
          </div>
        ) : (
          patients.map(patient => (
            <PatientCard key={patient.id}>
              <PatientInfo>
                <PatientAvatar>{getInitials(patient.name)}</PatientAvatar>
                <PatientDetails>
                  <PatientName>{patient.name}</PatientName>
                  <PatientContact>
                    <FaEnvelope /> {patient.email}
                  </PatientContact>
                  <PatientContact>
                    <FaPhone /> {patient.phone}
                  </PatientContact>
                  <PatientContact>
                    <FaMapMarkerAlt /> {patient.address}
                  </PatientContact>
                </PatientDetails>
              </PatientInfo>
              <OrdersCount>{patient.ordersCount} commande{patient.ordersCount > 1 ? 's' : ''}</OrdersCount>
            </PatientCard>
          ))
        )}
      </PatientsList>
    </PatientsContainer>
  );
};

export default Patients;

