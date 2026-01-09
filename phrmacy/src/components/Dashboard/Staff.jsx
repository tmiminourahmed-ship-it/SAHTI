import styled from 'styled-components';
import { FaUserTie, FaEnvelope, FaPhone, FaUserShield } from 'react-icons/fa';

const StaffContainer = styled.div`
  padding: 24px;
`;

const PageTitle = styled.h2`
  color: #17313E;
  margin-bottom: 24px;
  font-size: 24px;
  font-weight: 600;
`;

const InfoCard = styled.div`
  background: white;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  margin-bottom: 24px;
`;

const StaffCard = styled.div`
  padding: 20px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
`;

const StaffAvatar = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
`;

const StaffInfo = styled.div`
  flex: 1;
`;

const StaffName = styled.div`
  font-weight: 600;
  color: #17313E;
  font-size: 18px;
  margin-bottom: 4px;
`;

const StaffRole = styled.div`
  font-size: 14px;
  color: #718096;
  margin-bottom: 8px;
`;

const StaffContact = styled.div`
  font-size: 13px;
  color: #718096;
  display: flex;
  gap: 16px;
  align-items: center;
`;

const Staff = () => {
  // Données de démonstration - à remplacer par une vraie API
  const staffMembers = [
    {
      id: 1,
      name: 'Dr. Élise Lambert',
      role: 'Pharmacien Principal',
      email: 'elise.lambert@pharmacy.com',
      phone: '+216 12 345 678'
    }
  ];

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <StaffContainer>
      <PageTitle>Gestion du Personnel</PageTitle>
      
      <InfoCard>
        <h3 style={{ marginBottom: '16px', color: '#17313E' }}>Équipe de la Pharmacie</h3>
        {staffMembers.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>
            Aucun membre du personnel enregistré
          </div>
        ) : (
          staffMembers.map(member => (
            <StaffCard key={member.id}>
              <StaffAvatar>
                <FaUserTie />
              </StaffAvatar>
              <StaffInfo>
                <StaffName>{member.name}</StaffName>
                <StaffRole>{member.role}</StaffRole>
                <StaffContact>
                  <span><FaEnvelope /> {member.email}</span>
                  <span><FaPhone /> {member.phone}</span>
                </StaffContact>
              </StaffInfo>
            </StaffCard>
          ))
        )}
      </InfoCard>

      <InfoCard>
        <h3 style={{ marginBottom: '16px', color: '#17313E', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FaUserShield /> Informations
        </h3>
        <p style={{ color: '#718096', lineHeight: '1.6' }}>
          Cette section permet de gérer les membres de l'équipe de la pharmacie.
          Vous pouvez ajouter, modifier ou supprimer des membres du personnel.
        </p>
      </InfoCard>
    </StaffContainer>
  );
};

export default Staff;

