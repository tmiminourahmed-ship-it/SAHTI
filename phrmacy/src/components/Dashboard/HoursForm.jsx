import { useState, useEffect } from 'react';
import axios from 'axios';
import styled, { keyframes } from 'styled-components';
import { FaClock, FaCalendarAlt, FaSave } from 'react-icons/fa';

const days = ['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];

// ===== Animations =====
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const glow = keyframes`
  0% { text-shadow: 0 0 5px rgba(46, 204, 113, 0.5); }
  50% { text-shadow: 0 0 10px rgba(46, 204, 113, 0.8); }
  100% { text-shadow: 0 0 5px rgba(46, 204, 113, 0.5); }
`;

// ===== Styled Components =====
const Container = styled.form`
  max-width: 800px;
  margin: 50px auto;
  padding: 40px;
  background: #f8f9fa;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  color: #495057;
  display: flex;
  flex-direction: column;
  gap: 25px;
  animation: ${fadeIn} 0.6s ease-out;
  border: 1px solid #e9ecef;
`;

const Title = styled.h2`
  text-align: center;
  font-size: 28px;
  color: #2ecc71;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  animation: ${glow} 2s ease-in-out infinite;
`;

const Subtitle = styled.p`
  text-align: center;
  color: #6c757d;
  margin-bottom: 20px;
  font-size: 15px;
`;

const DayCard = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  background: #fff;
  padding: 15px 20px;
  border-radius: 15px;
  transition: all 0.3s;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
  border: 1px solid #e9ecef;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 12px rgba(0,0,0,0.1);
  }
`;

const DayLabel = styled.span`
  flex: 1;
  font-weight: 600;
  font-size: 16px;
  color: #212529;
  
  &::first-letter {
    color: #2ecc71;
    font-size: 1.2em;
  }
`;

const TimeInput = styled.input`
  flex: 1;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #ced4da;
  font-size: 15px;
  color: #495057;
  background: #fff;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #2ecc71;
    box-shadow: 0 0 0 3px rgba(46, 204, 113, 0.2);
  }
`;

const TimeSeparator = styled.span`
  color: #adb5bd;
  font-weight: bold;
`;

const SubmitButton = styled.button`
  background: #fff;
  color: #2ecc71;
  font-size: 16px;
  font-weight: 700;
  padding: 16px 30px;
  border-radius: 12px;
  border: 2px solid #2ecc71;
  cursor: pointer;
  align-self: center;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 10px;
  
  &:hover {
    background: #2ecc71;
    color: #fff;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(46, 204, 113, 0.3);
  }
  
  &:disabled {
    background: #e9ecef;
    color: #adb5bd;
    border-color: #e9ecef;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const Toast = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  background: #fff;
  color: #2ecc71;
  font-weight: 600;
  padding: 14px 25px;
  border-radius: 15px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.1);
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #2ecc71;
  animation: ${pulse} 1.5s infinite;
`;

const IconWrapper = styled.span`
  color: #2ecc71;
  font-size: 18px;
`;

const HoursForm = ({ adminId }) => {
  const [horaires, setHoraires] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchHours = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const { data } = await axios.get(`http://localhost:5000/api/admins/${adminId}/hours`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setHoraires(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchHours();
  }, [adminId]);

  const handleChange = (day, field, value) => {
    setHoraires(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`http://localhost:5000/api/admins/${adminId}/hours`, horaires, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  return (
    <>
      <Container onSubmit={handleSubmit}>
        <Title>
          <FaCalendarAlt /> Horaires de la pharmacie
        </Title>
        <Subtitle>Définissez les heures d'ouverture et de fermeture pour chaque jour</Subtitle>
        
        {days.map(day => (
          <DayCard key={day}>
            <DayLabel>{day.charAt(0).toUpperCase() + day.slice(1)}</DayLabel>
            <TimeInput
              type="time"
              value={horaires[day]?.open || ''}
              onChange={e => handleChange(day, 'open', e.target.value)}
            />
            <TimeSeparator>-</TimeSeparator>
            <TimeInput
              type="time"
              value={horaires[day]?.close || ''}
              onChange={e => handleChange(day, 'close', e.target.value)}
            />
            <IconWrapper>
              <FaClock />
            </IconWrapper>
          </DayCard>
        ))}
        
        <SubmitButton type="submit" disabled={loading}>
          <FaSave /> {loading ? 'Enregistrement...' : 'Enregistrer les horaires'}
        </SubmitButton>
      </Container>
      
      {success && (
        <Toast>
          <FaClock /> Horaires mis à jour avec succès !
        </Toast>
      )}
    </>
  );
};

export default HoursForm;