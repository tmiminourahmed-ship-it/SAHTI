import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import styled from 'styled-components';
import { FaChartLine, FaChartBar, FaChartPie, FaArrowUp } from 'react-icons/fa';

const API_BASE_URL = 'http://localhost:5000';

const AnalyticsContainer = styled.div`
  padding: 24px;
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
  gap: 24px;
  margin-top: 24px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    transform: translateY(-2px);
  }
`;

const ChartTitle = styled.h3`
  color: #17313E;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const StatsCards = styled.div`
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

const StatChange = styled.div`
  font-size: 12px;
  color: ${props => props.positive ? '#4CAF50' : '#DC3545'};
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const COLORS = ['#4CAF50', '#4C51BF', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

const Analytics = ({ dashboardStats }) => {
  const [chartsData, setChartsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChartsData();
  }, []);

  const fetchChartsData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;
      
      const res = await axios.get(`${API_BASE_URL}/api/dashboard/charts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChartsData(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement graphiques:', err);
      setLoading(false);
    }
  };

  // Préparer les données pour les graphiques
  const prepareOrdersByStatus = () => {
    if (!chartsData?.ordersByStatus) return [];
    return chartsData.ordersByStatus.map(item => ({
      name: item._id || 'Non défini',
      value: item.count || 0
    }));
  };

  const prepareOrdersByDay = () => {
    if (!chartsData?.ordersByDay) return [];
    return chartsData.ordersByDay.map(item => {
      const date = new Date(item._id + 'T00:00:00');
      return {
        date: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
        commandes: item.count || 0
      };
    });
  };

  // Données pour le graphique de tendance mensuelle
  const monthlyTrendData = dashboardStats ? [
    {
      mois: 'Mois Précédent',
      commandes: dashboardStats.orders?.lastMonth || 0
    },
    {
      mois: 'Ce Mois',
      commandes: dashboardStats.orders?.thisMonth || 0
    }
  ] : [];

  // Données pour le graphique des statuts
  const statusData = dashboardStats ? [
    { name: 'En Attente', value: dashboardStats.orders?.pending || 0, color: '#F59E0B' },
    { name: 'Validées', value: dashboardStats.orders?.validated || 0, color: '#4CAF50' },
    { name: 'Livrées', value: dashboardStats.orders?.delivered || 0, color: '#4C51BF' }
  ] : [];

  // Données pour le graphique des médicaments
  const medicationsData = dashboardStats ? [
    { name: 'En Stock', value: (dashboardStats.medications?.total || 0) - (dashboardStats.medications?.lowStock || 0) - (dashboardStats.medications?.outOfStock || 0), color: '#4CAF50' },
    { name: 'Stock Faible', value: dashboardStats.medications?.lowStock || 0, color: '#F59E0B' },
    { name: 'Rupture', value: dashboardStats.medications?.outOfStock || 0, color: '#EF4444' }
  ] : [];

  if (loading) {
    return (
      <AnalyticsContainer>
        <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
          Chargement des graphiques...
        </div>
      </AnalyticsContainer>
    );
  }

  return (
    <AnalyticsContainer>
      <StatsCards>
        <StatCard color="#4CAF50">
          <StatValue color="#4CAF50">{dashboardStats?.orders?.total || 0}</StatValue>
          <StatLabel>Total Commandes</StatLabel>
          {dashboardStats?.orders?.growthPercentage !== undefined && (
            <StatChange positive={dashboardStats.orders.growthPercentage >= 0}>
              <FaArrowUp />
              {dashboardStats.orders.growthPercentage >= 0 ? '+' : ''}{dashboardStats.orders.growthPercentage}%
            </StatChange>
          )}
        </StatCard>
        <StatCard color="#4C51BF">
          <StatValue color="#4C51BF">{dashboardStats?.patients?.unique || 0}</StatValue>
          <StatLabel>Patients Uniques</StatLabel>
        </StatCard>
        <StatCard color="#F59E0B">
          <StatValue color="#F59E0B">{dashboardStats?.orders?.pending || 0}</StatValue>
          <StatLabel>En Attente</StatLabel>
        </StatCard>
        <StatCard color="#EF4444">
          <StatValue color="#EF4444">{dashboardStats?.medications?.outOfStock || 0}</StatValue>
          <StatLabel>Ruptures de Stock</StatLabel>
        </StatCard>
      </StatsCards>

      <ChartsGrid>
        {/* Graphique en ligne - Commandes par jour */}
        <ChartCard>
          <ChartTitle>
            <FaChartLine /> Évolution des Commandes (7 derniers jours)
          </ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={prepareOrdersByDay()} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCommandes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#4CAF50" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis 
                dataKey="date" 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                tick={{ fill: '#718096' }}
              />
              <YAxis 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                tick={{ fill: '#718096' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
                labelStyle={{ color: '#17313E', fontWeight: '600' }}
              />
              <Area 
                type="monotone" 
                dataKey="commandes" 
                stroke="#4CAF50" 
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorCommandes)" 
                dot={{ fill: '#4CAF50', r: 4 }}
                activeDot={{ r: 6, fill: '#4CAF50' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Graphique en barres - Tendance mensuelle */}
        <ChartCard>
          <ChartTitle>
            <FaChartBar /> Comparaison Mensuelle
          </ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis 
                dataKey="mois" 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                tick={{ fill: '#718096' }}
              />
              <YAxis 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                tick={{ fill: '#718096' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
                labelStyle={{ color: '#17313E', fontWeight: '600' }}
              />
              <Bar 
                dataKey="commandes" 
                fill="#4CAF50"
                radius={[8, 8, 0, 0]}
                animationDuration={1000}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Graphique en camembert - Répartition des statuts */}
        <ChartCard>
          <ChartTitle>
            <FaChartPie /> Répartition des Statuts de Commandes
          </ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
                labelStyle={{ color: '#17313E', fontWeight: '600' }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Graphique en barres - Statuts détaillés */}
        <ChartCard>
          <ChartTitle>
            <FaChartBar /> Détail des Statuts
          </ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" stroke="#718096" style={{ fontSize: '12px' }} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                width={100}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Bar 
                dataKey="value" 
                radius={[0, 8, 8, 0]}
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Graphique en camembert - État des stocks */}
        <ChartCard>
          <ChartTitle>
            <FaChartPie /> État des Stocks
          </ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={medicationsData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {medicationsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
                labelStyle={{ color: '#17313E', fontWeight: '600' }}
              />
              <Legend 
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Graphique en ligne - Tendance générale */}
        <ChartCard>
          <ChartTitle>
            <FaChartLine /> Vue d'Ensemble
          </ChartTitle>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis 
                dataKey="mois" 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                tick={{ fill: '#718096' }}
              />
              <YAxis 
                stroke="#718096"
                style={{ fontSize: '12px' }}
                tick={{ fill: '#718096' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
                labelStyle={{ color: '#17313E', fontWeight: '600' }}
              />
              <Line 
                type="monotone" 
                dataKey="commandes" 
                stroke="#4CAF50" 
                strokeWidth={3}
                dot={{ fill: '#4CAF50', r: 6, strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 8, fill: '#4CAF50' }}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </ChartsGrid>
    </AnalyticsContainer>
  );
};

export default Analytics;

