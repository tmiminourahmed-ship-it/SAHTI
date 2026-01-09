import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaStore, FaPhone, FaIdCard, FaImage } from 'react-icons/fa';
import * as S from './AuthStyles';

const Auth = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    adresse: '',
    email: '',
    password: '',
    pharmacieNom: '',
    pharmacieAdresse: '',
    pharmacieTel: '',
    pharmacieLicence: '',
    lat: '',
    lng: '',
    image: null
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, image: e.target.files[0] }));
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/admins/login', {
        email: formData.email,
        password: formData.password
      });
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('admin', JSON.stringify(data.admin));
      onLogin(data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally { setLoading(false); }
  };

  // REGISTER STEP 1
  const handleRegisterStep1 = (e) => {
    e.preventDefault();
    setStep(2);
    setError('');
  };

  // REGISTER STEP 2
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const formDataToSend = new FormData();
      for (const key in formData) {
        if (formData[key] !== null) formDataToSend.append(key, formData[key]);
      }

      const { data } = await axios.post('http://localhost:5000/api/admins/register', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSuccess('Compte créé avec succès!');
      setTimeout(() => {
        setIsLogin(true);
        setStep(1);
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du compte');
    } finally { setLoading(false); }
  };

  return (
    <S.AuthContainer>
      <S.AuthCard>
        <S.AuthHeader>
          <S.Logo>SA<span>HTI</span></S.Logo>
          <S.AuthToggle>
            <S.ToggleButton $active={isLogin} onClick={() => { setIsLogin(true); setStep(1); setError(''); }}>
              Connexion
            </S.ToggleButton>
            <S.ToggleButton $active={!isLogin} onClick={() => { setIsLogin(false); setStep(1); setError(''); }}>
              Inscription
            </S.ToggleButton>
          </S.AuthToggle>
        </S.AuthHeader>

        {error && <S.ErrorMessage>{error}</S.ErrorMessage>}
        {success && <S.SuccessMessage>{success}</S.SuccessMessage>}

        {isLogin ? (
          <S.LoginForm onSubmit={handleLogin}>
            <S.FormGroup>
              <S.Input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
            </S.FormGroup>
            <S.FormGroup>
              <S.Input type="password" name="password" placeholder="Mot de passe" value={formData.password} onChange={handleChange} required />
            </S.FormGroup>
            <S.SubmitButton type="submit" disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </S.SubmitButton>
          </S.LoginForm>
        ) : (
          step === 1 ? (
            <S.RegisterForm onSubmit={handleRegisterStep1}>
              <S.FormTitle>Informations personnelles</S.FormTitle>
              <S.FormGroup>
                <S.Input type="text" name="name" placeholder="Nom complet" value={formData.name} onChange={handleChange} required />
              </S.FormGroup>
              <S.FormGroup>
                <S.Input type="text" name="adresse" placeholder="Adresse personnelle" value={formData.adresse} onChange={handleChange} required />
              </S.FormGroup>
              <S.FormGroup>
                <S.Input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
              </S.FormGroup>
              <S.FormGroup>
                <S.Input type="password" name="password" placeholder="Mot de passe" value={formData.password} onChange={handleChange} required />
              </S.FormGroup>
              <S.NextButton type="submit">Suivant</S.NextButton>
            </S.RegisterForm>
          ) : (
            <S.RegisterForm onSubmit={handleRegister}>
              <S.FormTitle>Informations de la pharmacie</S.FormTitle>
              <S.FormGroup>
                <S.InputIcon><FaStore />
                  <S.Input type="text" name="pharmacieNom" placeholder="Nom de la pharmacie" value={formData.pharmacieNom} onChange={handleChange} required />
                </S.InputIcon>
              </S.FormGroup>
              <S.FormGroup>
                <S.InputIcon><FaStore />
                  <S.Input type="text" name="pharmacieAdresse" placeholder="Adresse de la pharmacie" value={formData.pharmacieAdresse} onChange={handleChange} required />
                </S.InputIcon>
              </S.FormGroup>
              <S.FormGroup>
                <S.InputIcon><FaPhone />
                  <S.Input type="text" name="pharmacieTel" placeholder="Téléphone" value={formData.pharmacieTel} onChange={handleChange} />
                </S.InputIcon>
              </S.FormGroup>
              <S.FormGroup>
                <S.InputIcon><FaIdCard />
                  <S.Input type="text" name="pharmacieLicence" placeholder="Numéro de licence" value={formData.pharmacieLicence} onChange={handleChange} required />
                </S.InputIcon>
              </S.FormGroup>
              <S.FormGroup>
                <S.Input type="number" name="lat" placeholder="Latitude" value={formData.lat} onChange={handleChange} required />
              </S.FormGroup>
              <S.FormGroup>
                <S.Input type="number" name="lng" placeholder="Longitude" value={formData.lng} onChange={handleChange} required />
              </S.FormGroup>
              <S.FormGroup>
                <S.FileUpload>
                  <FaImage />
                  <span>Logo de la pharmacie</span>
                  <input type="file" name="image" onChange={handleFileChange} accept="image/*" />
                  {formData.image && <S.FileName>{formData.image.name}</S.FileName>}
                </S.FileUpload>
              </S.FormGroup>
              <S.ButtonGroup>
                <S.BackButton type="button" onClick={() => setStep(1)}>Retour</S.BackButton>
                <S.SubmitButton type="submit" disabled={loading}>
                  {loading ? 'Création...' : 'Créer mon compte'}
                </S.SubmitButton>
              </S.ButtonGroup>
            </S.RegisterForm>
          )
        )}
      </S.AuthCard>
    </S.AuthContainer>
  );
};

export default Auth;
