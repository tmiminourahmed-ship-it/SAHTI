import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBox, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import styled from 'styled-components';

const API_BASE_URL = 'http://localhost:5000';

const InventoryContainer = styled.div`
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

const MedicationsList = styled.div`
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
`;

const MedicationCard = styled.div`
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

const MedicationInfo = styled.div`
  flex: 1;
`;

const MedicationName = styled.div`
  font-weight: 600;
  color: #17313E;
  font-size: 16px;
  margin-bottom: 4px;
`;

const MedicationDetails = styled.div`
  font-size: 13px;
  color: #718096;
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
`;

const StockBadge = styled.div`
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: ${props => 
    props.stock === 0 ? '#FEE2E2' :
    props.stock < 10 ? '#FEF3C7' :
    '#D1FAE5'};
  color: ${props => 
    props.stock === 0 ? '#DC2626' :
    props.stock < 10 ? '#D97706' :
    '#059669'};
`;

const Inventory = () => {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    lowStock: 0,
    outOfStock: 0
  });

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${API_BASE_URL}/api/medications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMedications(res.data);
      setStats({
        total: res.data.length,
        lowStock: res.data.filter(m => m.quantityInStock > 0 && m.quantityInStock < 10).length,
        outOfStock: res.data.filter(m => m.quantityInStock === 0).length
      });
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement médicaments:', err);
      setLoading(false);
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { text: 'Rupture', icon: <FaExclamationTriangle /> };
    if (stock < 10) return { text: 'Stock faible', icon: <FaExclamationTriangle /> };
    return { text: 'En stock', icon: <FaCheckCircle /> };
  };

  if (loading) {
    return <InventoryContainer><PageTitle>Chargement...</PageTitle></InventoryContainer>;
  }

  return (
    <InventoryContainer>
      <PageTitle>Gestion de l'Inventaire</PageTitle>
      
      <StatsGrid>
        <StatCard color="#4CAF50">
          <StatValue color="#4CAF50">{stats.total}</StatValue>
          <StatLabel>Médicaments Totaux</StatLabel>
        </StatCard>
        <StatCard color="#F59E0B">
          <StatValue color="#F59E0B">{stats.lowStock}</StatValue>
          <StatLabel>Stock Faible</StatLabel>
        </StatCard>
        <StatCard color="#DC3545">
          <StatValue color="#DC3545">{stats.outOfStock}</StatValue>
          <StatLabel>Rupture de Stock</StatLabel>
        </StatCard>
      </StatsGrid>

      <MedicationsList>
        <h3 style={{ marginBottom: '16px', color: '#17313E' }}>Liste des Médicaments</h3>
        {medications.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>
            Aucun médicament trouvé
          </div>
        ) : (
          medications.map(med => {
            const status = getStockStatus(med.quantityInStock);
            return (
              <MedicationCard key={med._id}>
                <MedicationInfo>
                  <MedicationName>{med.name}</MedicationName>
                  <MedicationDetails>
                    {med.strength && <span>Dosage: {med.strength}</span>}
                    {med.category && <span>Catégorie: {med.category}</span>}
                    {med.price && <span>Prix: {med.price} TND</span>}
                  </MedicationDetails>
                </MedicationInfo>
                <StockBadge stock={med.quantityInStock}>
                  {status.icon} {med.quantityInStock} unités
                </StockBadge>
              </MedicationCard>
            );
          })
        )}
      </MedicationsList>
    </InventoryContainer>
  );
};

export default Inventory;

