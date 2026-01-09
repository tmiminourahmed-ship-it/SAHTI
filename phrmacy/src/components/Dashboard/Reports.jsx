import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaFileAlt, FaDownload, FaChartBar } from 'react-icons/fa';
import styled from 'styled-components';

const API_BASE_URL = 'http://localhost:5000';

const ReportsContainer = styled.div`
  padding: 24px;
`;

const PageTitle = styled.h2`
  color: #17313E;
  margin-bottom: 24px;
  font-size: 24px;
  font-weight: 600;
`;

const ReportsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 18px;
  margin-bottom: 24px;
`;

const ReportCard = styled.div`
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  border-left: 3px solid ${props => props.color || '#4CAF50'};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  }
`;

const ReportIcon = styled.div`
  font-size: 32px;
  color: ${props => props.color || '#4CAF50'};
  margin-bottom: 12px;
`;

const ReportTitle = styled.div`
  font-weight: 600;
  color: #17313E;
  font-size: 16px;
  margin-bottom: 8px;
`;

const ReportDescription = styled.div`
  font-size: 13px;
  color: #718096;
  margin-bottom: 12px;
`;

const DownloadButton = styled.button`
  background: ${props => props.color || '#4CAF50'};
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;

  &:hover {
    opacity: 0.9;
  }
`;

const StatsSection = styled.div`
  background: white;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  margin-bottom: 24px;
`;

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${API_BASE_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Erreur chargement statistiques:', err);
      setLoading(false);
    }
  };

  const reports = [
    {
      id: 1,
      title: 'Rapport des Commandes',
      description: 'Vue d\'ensemble de toutes les commandes traitées',
      color: '#4CAF50',
      icon: <FaFileAlt />
    },
    {
      id: 2,
      title: 'Rapport des Ventes',
      description: 'Analyse des ventes mensuelles et annuelles',
      color: '#4C51BF',
      icon: <FaChartBar />
    },
    {
      id: 3,
      title: 'Rapport d\'Inventaire',
      description: 'État des stocks et médicaments disponibles',
      color: '#F59E0B',
      icon: <FaFileAlt />
    }
  ];

  if (loading) {
    return <ReportsContainer><PageTitle>Chargement...</PageTitle></ReportsContainer>;
  }

  return (
    <ReportsContainer>
      <PageTitle>Rapports et Analyses</PageTitle>
      
      <ReportsGrid>
        {reports.map(report => (
          <ReportCard key={report.id} color={report.color}>
            <ReportIcon color={report.color}>{report.icon}</ReportIcon>
            <ReportTitle>{report.title}</ReportTitle>
            <ReportDescription>{report.description}</ReportDescription>
            <DownloadButton color={report.color}>
              <FaDownload /> Télécharger
            </DownloadButton>
          </ReportCard>
        ))}
      </ReportsGrid>

      {stats && (
        <StatsSection>
          <h3 style={{ marginBottom: '16px', color: '#17313E', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaChartBar /> Statistiques Rapides
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#4CAF50' }}>
                {stats.orders?.total || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#718096' }}>Commandes Totales</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#4C51BF' }}>
                {stats.orders?.pending || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#718096' }}>En Attente</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#047857' }}>
                {stats.orders?.delivered || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#718096' }}>Livrées</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '600', color: '#F59E0B' }}>
                {stats.medications?.total || 0}
              </div>
              <div style={{ fontSize: '13px', color: '#718096' }}>Médicaments</div>
            </div>
          </div>
        </StatsSection>
      )}
    </ReportsContainer>
  );
};

export default Reports;

