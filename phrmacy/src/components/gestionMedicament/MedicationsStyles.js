import styled from 'styled-components';

export const MedicationsContainer = styled.div`
  height: calc(100vh - 60px);
  overflow-y: auto;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

export const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

export const StatsCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  position: relative;
  border-left: 4px solid ${props => 
    props.$accent === 'warning' ? '#FFC107' : 
    props.$accent === 'danger' ? '#DC3545' : '#4CAF50'};

  h3 {
    margin: 0 0 10px 0;
    font-size: 14px;
    color: #666;
  }

  p {
    margin: 0;
    font-size: 24px;
    font-weight: bold;
    color: #333;
  }

  svg {
    position: absolute;
    right: 20px;
    top: 20px;
    font-size: 24px;
    color: rgba(0, 0, 0, 0.1);
  }
`;

export const TableContainer = styled.div`
  width: 100%;
  overflow-x: auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
`;

export const TableHeader = styled.thead`
  background-color: #F7FAFC;
  color: #4A5568;

  th {
    padding: 12px 15px;
    text-align: left;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    user-select: none;
    white-space: nowrap;

    svg {
      margin-left: 5px;
      font-size: 12px;
    }

    &:hover {
      background-color: #EDF2F7;
    }
  }
`;

export const TableBody = styled.tbody`
  tr:nth-child(even) {
    background-color: #F7FAFC;
  }
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid #EDF2F7;
  background-color: ${props => props.$lowStock ? '#FFF5F5' : 'transparent'};

  &:hover {
    background-color: #EBF8FF;
  }
`;

export const TableCell = styled.td`
  padding: 12px 15px;
  font-size: 13px;
  color: #4A5568;
`;

export const ActionButton = styled.button`
  background: ${props => props.$primary ? '#4299E1' : props.$danger ? '#F56565' : '#E2E8F0'};
  color: ${props => props.$primary ? 'white' : props.$danger ? 'white' : '#4A5568'};
  border: none;
  padding: 6px 12px;
  margin-right: 5px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s;

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  svg {
    font-size: 12px;
  }
`;

export const PrimaryButton = styled.button`
  background: #4CAF50;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;

  &:hover {
    background: #3D8B40;
  }

  svg {
    font-size: 14px;
  }
`;

export const SearchContainer = styled.div`
  display: flex;
  align-items: center;
  background: white;
  border-radius: 4px;
  padding: 8px 12px;
  border: 1px solid #E2E8F0;
  width: 300px;

  input {
    border: none;
    outline: none;
    margin-left: 8px;
    flex-grow: 1;
    font-size: 13px;
  }

  svg {
    color: #A0AEC0;
  }
`;

export const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

export const ModalContent = styled.div`
  background: white;
  border-radius: 8px;
  padding: 25px;
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;

  h2 {
    margin-top: 0;
    color: #2D3748;
    font-size: 20px;
    margin-bottom: 20px;
  }
`;

export const FormGroup = styled.div`
  margin-bottom: 15px;

  label {
    display: block;
    margin-bottom: 5px;
    font-size: 13px;
    color: #4A5568;
    font-weight: 500;
  }
`;

export const InputField = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #E2E8F0;
  border-radius: 4px;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #4CAF50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
  }
`;

export const SelectField = styled.select`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #E2E8F0;
  border-radius: 4px;
  font-size: 14px;
  background: white;

  &:focus {
    outline: none;
    border-color: #4CAF50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
  }
`;

export const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;

  button {
    padding: 8px 16px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s;

    &:first-child {
      background: #E2E8F0;
      border: none;
      color: #4A5568;

      &:hover {
        background: #CBD5E0;
      }
    }

    &:last-child {
      background: #4CAF50;
      border: none;
      color: white;

      &:hover {
        background: #3D8B40;
      }
    }
  }
`;

export const PaginationContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-top: 20px;

  button {
    padding: 5px 10px;
    border: 1px solid #E2E8F0;
    background: white;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: #EDF2F7;
    }

    &.active {
      background: #4CAF50;
      color: white;
      border-color: #4CAF50;
    }
  }
`;

export const TabContainer = styled.div`
  display: flex;
  border-bottom: 1px solid #E2E8F0;
  margin-bottom: 20px;
`;

export const TabButton = styled.button`
  padding: 10px 20px;
  background: none;
  border: none;
  border-bottom: 2px solid ${props => props.$active ? '#4CAF50' : 'transparent'};
  color: ${props => props.$active ? '#4CAF50' : '#718096'};
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: #4CAF50;
  }
`;

export const TransactionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  h3 {
    margin: 0;
    color: #2D3748;
  }
`;