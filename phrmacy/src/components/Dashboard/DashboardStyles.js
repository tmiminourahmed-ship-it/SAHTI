import styled, { css, keyframes } from 'styled-components';

// Couleurs modernes
const colors = {
  navbar: '#F7FAFC',
  text: '#17313E',
  accent: '#4CAF50',
  notification: '#EF4444',
  border: '#E2E8F0',
  background: '#FFFFFF',
  danger: '#DC3545'
};

// Animations
const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.03); }
  100% { transform: scale(1); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Structure principale
export const AppContainer = styled.div`
  display: flex;
  min-height: 100vh;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: ${colors.background};
  overflow: hidden;
  font-size: 0.85rem;
  padding-top: 60px;
  padding-left: ${props => props.$sidebarOpen ? '220px' : '64px'};
  transition: padding-left 0.25s cubic-bezier(0.4, 0, 0.2, 1);
`;

export const Sidebar = styled.nav`
  width: ${props => props.$open ? '220px' : '64px'};
  background: ${props => props.$open ? 'rgba(247, 250, 252, 0.8)' : colors.navbar};
  backdrop-filter: ${props => props.$open ? 'blur(8px)' : 'none'};
  color: ${colors.text};
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  z-index: 30;
  overflow-y: auto;
  flex-shrink: 0;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
`;

export const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  min-width: 0;
`;

export const Logo = styled.div`
  padding: 16px;
  margin-bottom: 8px;
  text-align: ${props => props.$collapsed ? 'center' : 'left'};
  white-space: nowrap;
 
  display: flex;
  align-items: center;
  justify-content: ${props => props.$collapsed ? 'center' : 'flex-start'};
  gap: 10px;
  
  img {
  width: ${props => props.$collapsed ? '120px' : '80px'};
  height: ${props => props.$collapsed ? '80px' : '60px'};
  transition: all 0.3s ease;
  object-fit: contain;
}

  
  h1 {
    font-size: ${props => props.$collapsed ? '0' : '18px'};
    opacity: ${props => props.$collapsed ? '0' : '1'};
    font-weight: 600;
    margin: 0;
    color: ${colors.text};
    transition: all 0.25s ease;
    width: ${props => props.$collapsed ? '0' : 'auto'};
    overflow: hidden;
  }
`;

export const NavList = styled.ul`
  list-style: none;
  padding: 12px 0;
  margin: 0;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
`;

export const NavGroup = styled.div`
  margin: ${props => props.$collapsed ? '6px 6px 12px' : '12px 12px 18px'};
  padding: ${props => props.$collapsed ? '6px 0' : '12px 0'};
  position: relative;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(12px);
  box-shadow: 0 3px 5px -1px rgba(0, 0, 0, 0.05), 0 2px 3px -1px rgba(0, 0, 0, 0.02);
  transition: all 0.25s ease;
`;

export const GroupTitle = styled.div`
  color: ${colors.text};
  opacity: 0.7;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 10px;
  padding: 0 ${props => props.$collapsed ? '12px' : '18px'};
  display: ${props => props.$collapsed ? 'none' : 'block'};
  transition: all 0.25s ease;
`;

export const NavItem = styled.li`
  margin: 3px ${props => props.$collapsed ? '6px' : '12px'};
  padding: 10px 14px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  overflow: hidden;
  position: relative;
  background: ${props => props.active ? 'rgba(76, 175, 80, 0.15)' : 'transparent'};
  
  ${props => props.active && css`
    animation: ${pulse} 0.4s ease;
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 2px;
      background: ${colors.accent};
      border-radius: 2px 0 0 2px;
    }
  `}
  
  &:hover {
    background: rgba(0, 0, 0, 0.03);
  }
  
  svg {
    margin-right: ${props => props.$collapsed ? '0' : '10px'};
    font-size: 16px;
    min-width: 20px;
    color: ${props => props.active ? colors.accent : colors.text};
    transition: all 0.15s ease;
  }
  
  span {
    font-size: 13px;
    font-weight: 500;
    opacity: ${props => props.$collapsed ? '0' : '1'};
    transition: opacity 0.15s ease 0.1s;
    overflow: hidden;
    color: ${props => props.active ? colors.accent : colors.text};
    flex: 1;
  }
`;

export const LogoutButton = styled(NavItem)`
  margin-top: auto;
  margin-bottom: 18px;
  background: rgba(220, 53, 69, 0.1);
  color: ${colors.danger};
  animation: ${fadeIn} 0.25s ease-out;
  
  &:hover {
    background: rgba(220, 53, 69, 0.2);
  }
  
  svg {
    color: ${colors.danger};
  }
  
  span {
    color: ${colors.danger};
  }
`;

export const Header = styled.header`
  background: ${colors.navbar};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  height: 60px;
  z-index: 20;
  position: fixed;
  top: 0;
  left: ${props => props.$sidebarOpen ? '220px' : '64px'};
  right: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: left 0.25s cubic-bezier(0.4, 0, 0.2, 1);
`;

export const HeaderSection = styled.div`
  display: flex;
  align-items: center;
  flex: ${props => props.$flex || 1};
  justify-content: ${props => props.$justify || 'flex-start'};
  gap: ${props => props.$gap || '12px'};
`;

export const LogoCompact = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
  
  img {
    height: 28px;
    width: auto;
  }
  
  span {
    font-weight: 600;
    color: ${colors.text};
    font-size: 16px;
    white-space: nowrap;
  }
`;

export const MenuToggle = styled.button`
  background: none;
  border: none;
  color: ${colors.text};
  cursor: pointer;
  font-size: 16px;
  padding: 6px;
  border-radius: 5px;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  margin-right: 12px;
  
  &:hover {
    background: rgba(0, 0, 0, 0.05);
  }
`;

export const SearchBar = styled.div`
  display: flex;
  align-items: center;
  background-color: ${colors.background};
  border-radius: 6px;
  padding: 6px 12px;
  width: 100%;
  max-width: 400px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid ${colors.border};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  position: relative;
  
  &:focus-within {
    border-color: ${colors.accent};
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
  }
  
  svg {
    color: ${colors.text};
    margin-right: 10px;
    opacity: 0.6;
    transition: all 0.15s ease;
    font-size: 14px;
  }
  
  &:focus-within svg {
    opacity: 1;
    color: ${colors.accent};
  }
  
  input {
    border: none;
    background: transparent;
    outline: none;
    width: 100%;
    font-size: 13px;
    color: ${colors.text};
    font-family: 'Inter', sans-serif;
    padding: 3px 0;
    
    &::placeholder {
      color: ${colors.text};
      opacity: 0.4;
      transition: opacity 0.15s ease;
    }
  }
`;

export const NotificationIcon = styled.div`
  position: relative;
  padding: 6px;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: ${colors.text};
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  
  svg {
    font-size: 16px;
  }
`;

export const NotificationBadge = styled.span`
  position: absolute;
  top: 2px;
  right: 2px;
  background-color: ${colors.notification};
  color: white;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: bold;
`;

export const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 6px;
  transition: all 0.15s ease;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
  
  img {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid ${colors.border};
  }
  
  div {
    display: flex;
    flex-direction: column;
    white-space: nowrap;
  }
  
  span {
    font-weight: 600;
    color: ${colors.text};
    font-size: 13px;
  }
  
  small {
    color: ${colors.text};
    opacity: 0.7;
    font-size: 11px;
  }
`;

export const MainContent = styled.main`
  padding: 24px;
  overflow-y: auto;
  background-color: white;
  flex-grow: 1;
  min-height: calc(100vh - 60px);
`;

export const PageTitle = styled.h2`
  color: ${colors.text};
  margin-bottom: 18px;
  font-size: 20px;
  font-weight: 600;
`;

export const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
  margin-bottom: 24px;
`;

export const Card = styled.div`
  background: white;
  border-radius: 10px;
  padding: 18px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border-left: 3px solid ${props => 
    props.accent === 'secondary' ? '#4C51BF' : 
    props.accent === 'tertiary' ? '#047857' : 
    colors.accent};
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 3px 5px rgba(0, 0, 0, 0.05);
  }
  
  h3 {
    color: ${colors.text};
    margin-top: 0;
    margin-bottom: 6px;
    font-size: 14px;
    font-weight: 500;
  }
  
  p {
    color: ${props => 
      props.accent === 'secondary' ? '#4C51BF' : 
      props.accent === 'tertiary' ? '#047857' : 
      colors.text};
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.2;
  }
`;
export const StatusButton = styled.button`
  padding: 6px 16px;
  border: none;
  border-radius: 20px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
  background-color: ${props => (props.$isOpen ? '#4CAF50' : '#DC3545')};

  &:hover {
    opacity: 0.9;
  }
`;

export const NavBadge = styled.span`
  background-color: ${props => props.$color || colors.notification};
  color: white;
  border-radius: 10px;
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 600;
  margin-left: auto;
  min-width: 18px;
  text-align: center;
  display: ${props => props.$collapsed ? 'none' : 'inline-block'};
`;