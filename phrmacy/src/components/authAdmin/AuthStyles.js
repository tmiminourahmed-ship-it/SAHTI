import styled from 'styled-components';

export const AuthContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f8f9fa;
  padding: 20px;
  font-family: 'Montserrat', sans-serif;
`;

export const AuthCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
  width: 100%;
  max-width: 480px;
  padding: 2.5rem;
  transition: all 0.3s ease;
  border-top: 4px solid #0d8a6a;
`;

export const AuthHeader = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

export const Logo = styled.h1`
  font-size: 2rem;
  color: #0a4a3a;
  margin-bottom: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.5px;
  span {
    font-weight: 400;
    color: #0d8a6a;
  }
`;

export const AuthToggle = styled.div`
  display: flex;
  background: #f1f3f5;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 1.5rem;
`;

export const ToggleButton = styled.button`
  flex: 1;
  padding: 0.75rem;
  border: none;
  background: ${props => props.$active ? 'white' : 'transparent'};
  color: ${props => props.$active ? '#0a4a3a' : '#6c757d'};
  font-weight: ${props => props.$active ? '600' : '500'};
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: ${props => props.$active ? '0 2px 4px rgba(0,0,0,0.05)' : 'none'};
  font-size: 0.95rem;
  font-family: 'Montserrat', sans-serif;
`;

export const FormTitle = styled.h2`
  font-size: 1.25rem;
  color: #0a4a3a;
  margin-bottom: 1.5rem;
  text-align: center;
  font-weight: 600;
  font-family: 'Montserrat', sans-serif;
`;

export const FormGroup = styled.div`
  margin-bottom: 1.25rem;
`;

export const InputIcon = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  svg {
    position: absolute;
    left: 1rem;
    color: #adb5bd;
    font-size: 1rem;
  }
`;

export const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  box-sizing: border-box;
  color: #495057;
  font-family: 'Montserrat', sans-serif;
  
  &:focus {
    border-color: #0d8a6a;
    box-shadow: 0 0 0 3px rgba(13, 138, 106, 0.1);
    outline: none;
  }
  
  &::placeholder {
    color: #adb5bd;
    font-family: 'Montserrat', sans-serif;
  }
`;

export const FileUpload = styled.label`
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  border: 1px dashed #dee2e6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f8f9fa;
  box-sizing: border-box;
  font-family: 'Montserrat', sans-serif;
  
  &:hover {
    border-color: #0d8a6a;
    background: #f1f8f5;
  }
  
  svg {
    margin-right: 0.75rem;
    color: #6c757d;
  }
  
  span {
    font-size: 0.9rem;
    color: #495057;
  }
  
  input {
    display: none;
  }
`;

export const FileName = styled.span`
  margin-left: auto;
  font-size: 0.8rem;
  color: #0d8a6a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 40%;
  font-family: 'Montserrat', sans-serif;
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
`;

export const BaseButton = styled.button`
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  flex: 1;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Montserrat', sans-serif;
`;

export const SubmitButton = styled(BaseButton)`
  background: #0d8a6a;
  color: white;
  
  &:hover {
    background: #0a4a3a;
  }
  
  &:disabled {
    background: #a0cfc0;
    cursor: not-allowed;
  }
`;

export const NextButton = styled(SubmitButton)``;

export const BackButton = styled(BaseButton)`
  background: #f8f9fa;
  color: #6c757d;
  
  &:hover {
    background: #e9ecef;
  }
`;

export const ErrorMessage = styled.div`
  padding: 0.75rem 1rem;
  background: #fff0f0;
  color: #dc3545;
  border-radius: 8px;
  margin-bottom: 1.25rem;
  font-size: 0.85rem;
  text-align: center;
  border: 1px solid #ffd6d6;
  font-family: 'Montserrat', sans-serif;
`;

export const SuccessMessage = styled.div`
  padding: 0.75rem 1rem;
  background: #f0fff4;
  color: #28a745;
  border-radius: 8px;
  margin-bottom: 1.25rem;
  font-size: 0.85rem;
  text-align: center;
  border: 1px solid #d4edda;
  font-family: 'Montserrat', sans-serif;
`;

export const LoginForm = styled.form`
  display: flex;
  flex-direction: column;
`;

export const RegisterForm = styled.form`
  display: flex;
  flex-direction: column;
`;