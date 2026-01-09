import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FaPills,
  FaUserInjured,
  FaChartLine,
  FaBell,
  FaBars,
  FaBoxes,
  FaUsersCog,
  FaFileMedical,
  FaEnvelope,
  FaSignOutAlt,
  FaClock
} from 'react-icons/fa';
import logo from '../../assets/logo.png';
import {
  AppContainer,
  Sidebar,
  Header,
  MainContent,
  Logo,
  NavList,
  NavItem,
  NavGroup,
  GroupTitle,
  NotificationBadge,
  UserProfile,
  PageTitle,
  CardGrid,
  Card,
  MenuToggle,
  ContentWrapper,
  HeaderSection,
  NotificationIcon,
  LogoutButton,
  StatusButton
} from './DashboardStyles';
import Medications from '../gestionMedicament/Medications';
import HoursForm from './HoursForm';
import Patients from './Patients';
import Inventory from './Inventory';
import Staff from './Staff';
import Reports from './Reports';
import Analytics from './Analytics';

const API_BASE_URL = 'http://localhost:5000';

const Dashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [orders, setOrders] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [ordersPanelOpen, setOrdersPanelOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      const admin = JSON.parse(storedAdmin);
      setAdminData(admin);
      setIsOpen(admin.isOpen || false); // initialise toggle
    }
  }, []);

  // Charger les statistiques du dashboard
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        if (!token) return;
        const res = await axios.get(`${API_BASE_URL}/api/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDashboardStats(res.data);
      } catch (err) {
        console.error('Erreur chargement statistiques:', err);
      }
    };

    fetchDashboardStats();
    const id = setInterval(fetchDashboardStats, 30000); // refresh toutes les 30s
    return () => clearInterval(id);
  }, []);

  // Charger les commandes de la pharmacie + badge dynamique
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (!adminData) return;
        const token = localStorage.getItem('adminToken');
        const res = await axios.get(`${API_BASE_URL}/api/orders/pharmacy`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const fetched = Array.isArray(res.data) ? res.data : [];
        setOrders(fetched);
        const count = fetched.filter(o => (o.status || 'En attente') === 'En attente').length;
        setUnreadCount(count);
      } catch (err) {
        // Eviter d'inonder la console si non authentifié
        // console.error('Erreur chargement commandes:', err?.response?.data || err.message);
      }
    };

    fetchOrders();
    const id = setInterval(fetchOrders, 10000); // refresh toutes les 10s
    return () => clearInterval(id);
  }, [adminData]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const handleLogout = () => {
    onLogout();
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/');
  };

  // 🔹 Toggle statut Ouvert/Fermé
  const handleStatusToggle = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.patch(
        `http://localhost:5000/api/admins/${adminData.id}/status`,
        { isOpen: !isOpen },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsOpen(res.data.isOpen);
      setAdminData({ ...adminData, isOpen: res.data.isOpen });
      localStorage.setItem('admin', JSON.stringify({ ...adminData, isOpen: res.data.isOpen }));
    } catch (err) {
      console.error('Erreur mise à jour statut:', err);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Analytics dashboardStats={dashboardStats} />;
      case 'medications':
        return <Medications />;
      case 'patients':
        return <Patients />;
      case 'inventory':
        return <Inventory />;
      case 'staff':
        return <Staff />;
      case 'reports':
        return <Reports />;
      case 'hours':
        return adminData ? <HoursForm adminId={adminData.id} /> : <p>Chargement...</p>;
      default:
        return null;
    }
  };

  return (
    <AppContainer $sidebarOpen={sidebarOpen}>
      <Sidebar $open={sidebarOpen}>
        <Logo $collapsed={!sidebarOpen}>
          <img src={logo} alt="Logo SAHTI" />
          {sidebarOpen && <h1>{adminData?.pharmacieNom || 'SAHTI'}</h1>}
        </Logo>

        <NavList>
          <NavGroup $collapsed={!sidebarOpen}>
            {sidebarOpen && <GroupTitle>Analytique</GroupTitle>}
            <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} $collapsed={!sidebarOpen}>
              <FaChartLine />
              {sidebarOpen && <span>Analytics</span>}
            </NavItem>
            <NavItem active={activeTab === 'patients'} onClick={() => setActiveTab('patients')} $collapsed={!sidebarOpen}>
              <FaUserInjured />
              {sidebarOpen && (
                <>
                  <span>Patients</span>
                  {dashboardStats?.patients?.unique > 0 && (
                    <span style={{
                      background: '#4C51BF',
                      color: 'white',
                      borderRadius: '10px',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: '600',
                      marginLeft: 'auto'
                    }}>
                      {dashboardStats.patients.unique}
                    </span>
                  )}
                </>
              )}
            </NavItem>
            <NavItem active={activeTab === 'medications'} onClick={() => setActiveTab('medications')} $collapsed={!sidebarOpen}>
              <FaPills />
              {sidebarOpen && (
                <>
                  <span>Médicaments</span>
                  {dashboardStats?.medications?.lowStock > 0 && (
                    <span style={{
                      background: '#F59E0B',
                      color: 'white',
                      borderRadius: '10px',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: '600',
                      marginLeft: 'auto'
                    }}>
                      {dashboardStats.medications.lowStock}
                    </span>
                  )}
                </>
              )}
            </NavItem>
            <NavItem active={activeTab === 'hours'} onClick={() => setActiveTab('hours')} $collapsed={!sidebarOpen}>
              <FaClock />
              {sidebarOpen && <span>Horaires</span>}
            </NavItem>
          </NavGroup>

          <NavGroup $collapsed={!sidebarOpen}>
            {sidebarOpen && <GroupTitle>Gestion</GroupTitle>}
            <NavItem active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} $collapsed={!sidebarOpen}>
              <FaBoxes />
              {sidebarOpen && (
                <>
                  <span>Inventaire</span>
                  {dashboardStats?.medications?.outOfStock > 0 && (
                    <span style={{
                      background: '#DC3545',
                      color: 'white',
                      borderRadius: '10px',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: '600',
                      marginLeft: 'auto'
                    }}>
                      {dashboardStats.medications.outOfStock}
                    </span>
                  )}
                </>
              )}
            </NavItem>
            <NavItem active={activeTab === 'staff'} onClick={() => setActiveTab('staff')} $collapsed={!sidebarOpen}>
              <FaUsersCog />
              {sidebarOpen && <span>Personnel</span>}
            </NavItem>
            <NavItem active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} $collapsed={!sidebarOpen}>
              <FaFileMedical />
              {sidebarOpen && <span>Rapports</span>}
            </NavItem>
          </NavGroup>

          <LogoutButton onClick={handleLogout} $collapsed={!sidebarOpen}>
            <FaSignOutAlt />
            {sidebarOpen && <span>Déconnexion</span>}
          </LogoutButton>
        </NavList>
      </Sidebar>

      <ContentWrapper>
        <Header $sidebarOpen={sidebarOpen}>
          <HeaderSection $gap="12px">
            <MenuToggle onClick={toggleSidebar}>
              <FaBars />
            </MenuToggle>
          </HeaderSection>

          {/* 🔹 Toggle Ouvert/Fermé à la place du SearchBar */}
          <HeaderSection $justify="center">
            <StatusButton onClick={handleStatusToggle} $isOpen={isOpen}>
              {isOpen ? 'Ouverte' : 'Fermée'}
            </StatusButton>
          </HeaderSection>

          <HeaderSection $justify="flex-end" $gap="20px">
            <NotificationIcon onClick={() => setOrdersPanelOpen(v => !v)}>
              <FaBell />
              {unreadCount > 0 && <NotificationBadge>{unreadCount}</NotificationBadge>}
            </NotificationIcon>

            <NotificationIcon>
              <FaEnvelope />
            </NotificationIcon>

            <UserProfile>
              <img
                src={
                  adminData?.image
                    ? `http://localhost:5000/uploads/${adminData.image}`
                    : 'https://randomuser.me/api/portraits/women/65.jpg'
                }
                alt="Profile"
              />
              {sidebarOpen && (
                <div>
                  <span>{adminData?.name || 'Dr. Élise Lambert'}</span>
                  <small>Pharmacien{adminData ? 'ne' : ''} Principal{adminData ? 'e' : ''}</small>
                </div>
              )}
            </UserProfile>
          </HeaderSection>
        </Header>

        {/* Panneau des commandes (dropdown) */}
        {ordersPanelOpen && (
          <div style={{
            position: 'fixed', top: 60, right: 24, zIndex: 50,
            width: 360, maxHeight: 480, overflowY: 'auto',
            background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10,
            boxShadow: '0 6px 18px rgba(0,0,0,0.08)', padding: 12
          }}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
              <strong>Commandes récentes</strong>
              <button onClick={() => setOrdersPanelOpen(false)} style={{border:'none', background:'transparent', cursor:'pointer'}}>Fermer</button>
            </div>
            {orders.length === 0 ? (
              <div style={{padding: 12, color:'#718096'}}>Aucune commande</div>
            ) : (
              orders.map((o) => (
                <div key={o._id}
                  style={{
                    border:'1px solid #EDF2F7', borderRadius:8, padding:10, marginBottom:10,
                    background: (o.status || 'En attente') === 'En attente' ? 'rgba(76,175,80,0.06)' : '#fff'
                  }}>
                  <div style={{display:'flex', justifyContent:'space-between', marginBottom:6}}>
                    <span style={{fontWeight:600, color:'#17313E'}}>Commande</span>
                    <span style={{fontSize:12, color:'#718096'}}>{new Date(o.createdAt || o.updatedAt || Date.now()).toLocaleString()}</span>
                  </div>
                  <div style={{fontSize:13, color:'#4A5568'}}>
                    Client: {o.userId?.name || '—'}<br/>
                    Statut: {o.status || 'En attente'}
                  </div>
                  <div style={{display:'flex', gap:8, marginTop:8}}>
                    <button
                      onClick={() => setSelectedOrder(o)}
                      style={{
                        border:'1px solid #CBD5E0', background:'#fff', padding:'6px 10px', borderRadius:6, cursor:'pointer'
                      }}
                    >Détails</button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Modal détails commande */}
        {selectedOrder && (
          <div style={{
            position:'fixed', inset:0, background:'rgba(0,0,0,0.35)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:60
          }}>
            <div style={{
              width: 520, maxWidth:'92%', background:'#fff', borderRadius:12, padding:16,
              boxShadow:'0 10px 24px rgba(0,0,0,0.12)'
            }}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
                <strong>Détails de la commande</strong>
                <button onClick={() => setSelectedOrder(null)} style={{border:'none', background:'transparent', cursor:'pointer'}}>Fermer</button>
              </div>
              <div style={{fontSize:14, color:'#2D3748', lineHeight:1.6}}>
                <div><b>Client:</b> {selectedOrder.userId?.name || '—'}</div>
                <div><b>Email:</b> {selectedOrder.userId?.email || '—'}</div>
                <div><b>Téléphone:</b> {selectedOrder.userId?.phone || selectedOrder.contactPhone || '—'}</div>
                <div><b>Adresse:</b> {selectedOrder.userId?.adresse || selectedOrder.userId?.address?.street || '—'}</div>
                <div><b>Statut:</b> {selectedOrder.status || 'En attente'}</div>
                <div><b>Date:</b> {new Date(selectedOrder.createdAt || Date.now()).toLocaleString()}</div>
                <div style={{marginTop:10}}>
                  <b>Ordonnance:</b> {selectedOrder.ordonnanceId ? 'Oui' : 'Non'}
                </div>
                {selectedOrder.ordonnanceId?.imageUrl && (
                  <div style={{marginTop:10}}>
                    <img
                      src={`${API_BASE_URL}/uploads/${selectedOrder.ordonnanceId.imageUrl}`}
                      alt="Ordonnance"
                      style={{
                        width: '100%',
                        maxHeight: 360,
                        objectFit: 'cover',
                        borderRadius: 10,
                        border: '1px solid #E2E8F0'
                      }}
                    />
                  </div>
                )}
                {Array.isArray(selectedOrder.medicaments) && selectedOrder.medicaments.length > 0 && (
                  <div style={{marginTop:10}}>
                    <b>Médicaments:</b>
                    <ul style={{margin:'6px 0 0 18px'}}>
                      {selectedOrder.medicaments.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Actions: Accepter / Refuser */}
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:8, marginTop:14}}>
                <div>
                  <button
                    onClick={async () => {
                      try {
                        const token = localStorage.getItem('adminToken');
                        await axios.patch(`${API_BASE_URL}/api/orders/${selectedOrder._id}/status`, { status: 'Validée' }, {
                          headers: { Authorization: `Bearer ${token}` }
                        });
                        setSelectedOrder({ ...selectedOrder, status: 'Validée' });
                      } catch (e) {}
                    }}
                    style={{
                      border:'1px solid #38A169', background:'#38A169', color:'#fff', padding:'6px 10px', borderRadius:6, cursor:'pointer', marginRight:8
                    }}
                  >Accepter</button>

                  <button
                    onClick={async () => {
                      try {
                        const token = localStorage.getItem('adminToken');
                        await axios.patch(`${API_BASE_URL}/api/orders/${selectedOrder._id}/status`, { status: 'Refusée' }, {
                          headers: { Authorization: `Bearer ${token}` }
                        });
                        setSelectedOrder({ ...selectedOrder, status: 'Refusée' });
                      } catch (e) {}
                    }}
                    style={{
                      border:'1px solid #E53E3E', background:'#E53E3E', color:'#fff', padding:'6px 10px', borderRadius:6, cursor:'pointer'
                    }}
                  >Refuser</button>
                </div>

                <button onClick={() => setSelectedOrder(null)} style={{
                  border:'1px solid #CBD5E0', background:'#fff', padding:'6px 10px', borderRadius:6, cursor:'pointer'
                }}>Fermer</button>
              </div>
            </div>
          </div>
        )}

        <MainContent>{renderContent()}</MainContent>
      </ContentWrapper>
    </AppContainer>
  );
};

export default Dashboard;
