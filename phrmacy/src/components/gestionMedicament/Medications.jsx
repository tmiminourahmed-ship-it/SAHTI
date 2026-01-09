import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaPills, 
  FaPlus, 
  FaSearch, 
  FaEdit, 
  FaTrash, 
  FaBoxOpen,
  FaArrowUp,
  FaArrowDown,
  FaFilter,
  FaHistory
} from 'react-icons/fa';
import {
  MedicationsContainer,
  StatsContainer,
  StatsCard,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  ActionButton,
  PrimaryButton,
  SearchContainer,
  ModalOverlay,
  ModalContent,
  FormGroup,
  InputField,
  SelectField,
  ButtonGroup,
  PaginationContainer,
  TabButton,
  TabContainer,
  TransactionHeader
} from './MedicationsStyles';

const Medications = () => {
  const [medications, setMedications] = useState([]);
  const [filteredMeds, setFilteredMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [currentMed, setCurrentMed] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('list');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    dosageForm: '',
    strength: '',
    category: '',
    price: '',
    quantityInStock: '',
    batchNumber: '',
    expiryDate: '',
    supplier: ''
  });
  const [transactionData, setTransactionData] = useState({
    type: 'restock',
    quantity: '',
    note: ''
  });

  const itemsPerPage = 10;

  // Configure token pour toutes les requêtes axios
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    fetchMedications();
  }, []);

  // Filtrage par recherche
  useEffect(() => {
    const filtered = medications.filter(med =>
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (med.category && med.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (med.batchNumber && med.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredMeds(filtered);
    setCurrentPage(1);
  }, [searchTerm, medications]);

  // Fetch médicaments
  const fetchMedications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/medications/');
      setMedications(response.data || []);
      setFilteredMeds(response.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching medications:', err);
      setError(err.message);
      setMedications([]);
      setFilteredMeds([]);
      setLoading(false);
    }
  };

  // Fetch transactions d’un médicament
  const fetchTransactions = async (medId) => {
    try {
      setTransactionsLoading(true);
      const response = await axios.get(`http://localhost:5000/api/medications/${medId}/transactions`);
      setTransactions(response.data || []);
      setTransactionsLoading(false);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setTransactions([]);
      setTransactionsLoading(false);
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });

    const sorted = [...filteredMeds].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setFilteredMeds(sorted);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTransactionInputChange = (e) => {
    const { name, value } = e.target;
    setTransactionData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentMed) {
        await axios.put(`http://localhost:5000/api/medications/${currentMed._id}`, formData);
      } else {
        await axios.post('http://localhost:5000/api/medications/', formData);
      }
      await fetchMedications();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error('Error saving medication:', err);
      setError(err.message);
    }
  };

  const handleTransactionSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/medications/${currentMed._id}/stock`, transactionData);
      await fetchMedications();
      await fetchTransactions(currentMed._id);
      setShowTransactionModal(false);
      setTransactionData({ type: 'restock', quantity: '', note: '' });
    } catch (err) {
      console.error('Error saving transaction:', err);
      setError(err.message);
    }
  };

  const editMedication = (med) => {
    setCurrentMed(med);
    setFormData({
      name: med.name,
      description: med.description || '',
      dosageForm: med.dosageForm || '',
      strength: med.strength || '',
      category: med.category || '',
      price: med.price || '',
      quantityInStock: med.quantityInStock || '',
      batchNumber: med.batchNumber || '',
      expiryDate: med.expiryDate ? med.expiryDate.split('T')[0] : '',
      supplier: med.supplier || ''
    });
    setShowModal(true);
  };

  const deleteMedication = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce médicament?')) {
      try {
        await axios.delete(`http://localhost:5000/api/medications/${id}`);
        await fetchMedications();
      } catch (err) {
        console.error('Error deleting medication:', err);
        setError(err.message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      dosageForm: '',
      strength: '',
      category: '',
      price: '',
      quantityInStock: '',
      batchNumber: '',
      expiryDate: '',
      supplier: ''
    });
    setCurrentMed(null);
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredMeds.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredMeds.length / itemsPerPage);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Stats
  const totalMeds = medications.length;
  const lowStock = medications.filter(med => med.quantityInStock < 10).length;
  const expiredMeds = medications.filter(med => med.expiryDate && new Date(med.expiryDate) < new Date()).length;

  if (loading) return <MedicationsContainer>Chargement en cours...</MedicationsContainer>;
  if (error) return <MedicationsContainer>Erreur: {error}</MedicationsContainer>;

  return (
    <MedicationsContainer>
      <StatsContainer>
        <StatsCard $accent="primary">
          <h3>Total Médicaments</h3>
          <p>{totalMeds}</p>
          <FaPills />
        </StatsCard>
        <StatsCard $accent="warning">
          <h3>Stock Faible</h3>
          <p>{lowStock}</p>
          <FaBoxOpen />
        </StatsCard>
        <StatsCard $accent="danger">
          <h3>Expirés/Périmés</h3>
          <p>{expiredMeds}</p>
          <FaBoxOpen />
        </StatsCard>
      </StatsContainer>

      <TabContainer>
        <TabButton $active={activeTab==='list'} onClick={()=>setActiveTab('list')}>Liste des Médicaments</TabButton>
        <TabButton $active={activeTab==='transactions'} onClick={()=>{
          if(currentMed) fetchTransactions(currentMed._id);
          setActiveTab('transactions');
        }}>Transactions de Stock</TabButton>
      </TabContainer>

      {activeTab==='list' ? (
        <>
          {/* Recherche et ajout */}
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'20px' }}>
            <SearchContainer>
              <FaSearch />
              <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/>
              <FaFilter />
            </SearchContainer>
            <PrimaryButton onClick={()=>setShowModal(true)}><FaPlus /> Ajouter Médicament</PrimaryButton>
          </div>

          {/* Table médicaments */}
          <TableContainer>
            <TableHeader>
              <tr>
                <th onClick={()=>handleSort('name')}>Nom {sortConfig.key==='name' && (sortConfig.direction==='asc'?<FaArrowUp />:<FaArrowDown />)}</th>
                <th onClick={()=>handleSort('category')}>Catégorie {sortConfig.key==='category' && (sortConfig.direction==='asc'?<FaArrowUp />:<FaArrowDown />)}</th>
                <th onClick={()=>handleSort('dosageForm')}>Forme {sortConfig.key==='dosageForm' && (sortConfig.direction==='asc'?<FaArrowUp />:<FaArrowDown />)}</th>
                <th onClick={()=>handleSort('strength')}>Dosage {sortConfig.key==='strength' && (sortConfig.direction==='asc'?<FaArrowUp />:<FaArrowDown />)}</th>
                <th onClick={()=>handleSort('quantityInStock')}>Stock {sortConfig.key==='quantityInStock' && (sortConfig.direction==='asc'?<FaArrowUp />:<FaArrowDown />)}</th>
                <th onClick={()=>handleSort('expiryDate')}>Expiration {sortConfig.key==='expiryDate' && (sortConfig.direction==='asc'?<FaArrowUp />:<FaArrowDown />)}</th>
                <th>Actions</th>
              </tr>
            </TableHeader>
            <TableBody>
              {currentItems.length>0 ? currentItems.map(med=>(
                <TableRow key={med._id} $lowStock={med.quantityInStock<10}>
                  <TableCell>{med.name}</TableCell>
                  <TableCell>{med.category||'-'}</TableCell>
                  <TableCell>{med.dosageForm||'-'}</TableCell>
                  <TableCell>{med.strength||'-'}</TableCell>
                  <TableCell>{med.quantityInStock}</TableCell>
                  <TableCell>{med.expiryDate ? new Date(med.expiryDate).toLocaleDateString() : '-'}</TableCell>
                  <TableCell>
                    <ActionButton onClick={()=>editMedication(med)}><FaEdit /></ActionButton>
                    <ActionButton $danger onClick={()=>deleteMedication(med._id)}><FaTrash /></ActionButton>
                    <ActionButton $primary onClick={()=>{
                      setCurrentMed(med);
                      fetchTransactions(med._id);
                      setActiveTab('transactions');
                    }}><FaHistory /> Historique</ActionButton>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan="7" style={{textAlign:'center'}}>Aucun médicament trouvé</TableCell></TableRow>
              )}
            </TableBody>
          </TableContainer>

          {/* Pagination */}
          {totalPages>1 && (
            <PaginationContainer>
              {Array.from({length:totalPages},(_,i)=>i+1).map(num=>(
                <button key={num} onClick={()=>paginate(num)} className={currentPage===num?'active':''}>{num}</button>
              ))}
            </PaginationContainer>
          )}
        </>
      ) : (
        <div>
          <TransactionHeader>
            <h3>Historique des transactions pour: {currentMed?.name || 'Sélectionnez un médicament'}</h3>
            {currentMed && <PrimaryButton onClick={()=>setShowTransactionModal(true)}><FaPlus /> Nouvelle Transaction</PrimaryButton>}
          </TransactionHeader>

          {!currentMed ? (
            <div style={{textAlign:'center', marginTop:'20px'}}>
              <p>Veuillez sélectionner un médicament depuis la liste pour voir ses transactions</p>
              <PrimaryButton onClick={()=>setActiveTab('list')}>Retour à la liste</PrimaryButton>
            </div>
          ) : (
            <>
              <PrimaryButton onClick={()=>setActiveTab('list')} style={{marginBottom:'15px'}}>Retour à la liste</PrimaryButton>
              {transactionsLoading ? <p>Chargement des transactions...</p> : (
                <TableContainer>
                  <TableHeader>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Quantité</th>
                      <th>Note</th>
                    </tr>
                  </TableHeader>
                  <TableBody>
                    {transactions.length>0 ? transactions.map(trx=>(
                      <TableRow key={trx._id}>
                        <TableCell>{new Date(trx.date).toLocaleString()}</TableCell>
                        <TableCell>{trx.type==='restock'?'Réapprovisionnement': trx.type==='dispense'?'Dispensation':'Ajustement'}</TableCell>
                        <TableCell>{trx.quantity}</TableCell>
                        <TableCell>{trx.note||'-'}</TableCell>
                      </TableRow>
                    )) : (
                      <TableRow><TableCell colSpan="4" style={{textAlign:'center'}}>Aucune transaction trouvée</TableCell></TableRow>
                    )}
                  </TableBody>
                </TableContainer>
              )}
            </>
          )}
        </div>
      )}

      {/* Modal Médicament */}
      {showModal && (
        <ModalOverlay>
          <ModalContent>
            <h2>{currentMed?'Modifier Médicament':'Ajouter Nouveau Médicament'}</h2>
            <form onSubmit={handleSubmit}>
              <FormGroup>
                <label>Nom du Médicament</label>
                <InputField type="text" name="name" value={formData.name} onChange={handleInputChange} required/>
              </FormGroup>
              <FormGroup>
                <label>Description</label>
                <InputField as="textarea" name="description" value={formData.description} onChange={handleInputChange}/>
              </FormGroup>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
                <FormGroup>
                  <label>Forme Galénique</label>
                  <SelectField name="dosageForm" value={formData.dosageForm} onChange={handleInputChange}>
                    <option value="">Sélectionner</option>
                    <option value="comprimé">Comprimé</option>
                    <option value="gélule">Gélule</option>
                    <option value="sirop">Sirop</option>
                    <option value="injection">Injection</option>
                    <option value="pommade">Pommade</option>
                  </SelectField>
                </FormGroup>
                <FormGroup>
                  <label>Dosage</label>
                  <InputField type="text" name="strength" value={formData.strength} onChange={handleInputChange} placeholder="ex: 500mg"/>
                </FormGroup>
              </div>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
                <FormGroup>
                  <label>Catégorie</label>
                  <InputField type="text" name="category" value={formData.category} onChange={handleInputChange}/>
                </FormGroup>
                <FormGroup>
                  <label>Prix (TND)</label>
                  <InputField type="number" name="price" value={formData.price} onChange={handleInputChange} step="0.01"/>
                </FormGroup>
              </div>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
                <FormGroup>
                  <label>Quantité en Stock</label>
                  <InputField type="number" name="quantityInStock" value={formData.quantityInStock} onChange={handleInputChange}/>
                </FormGroup>
                <FormGroup>
                  <label>Numéro de Lot</label>
                  <InputField type="text" name="batchNumber" value={formData.batchNumber} onChange={handleInputChange}/>
                </FormGroup>
              </div>

              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'15px'}}>
                <FormGroup>
                  <label>Date d'Expiration</label>
                  <InputField type="date" name="expiryDate" value={formData.expiryDate} onChange={handleInputChange}/>
                </FormGroup>
                <FormGroup>
                  <label>Fournisseur</label>
                  <InputField type="text" name="supplier" value={formData.supplier} onChange={handleInputChange}/>
                </FormGroup>
              </div>

              <ButtonGroup>
                <button type="button" onClick={()=>{setShowModal(false); resetForm();}}>Annuler</button>
                <button type="submit">{currentMed?'Mettre à jour':'Ajouter'}</button>
              </ButtonGroup>
            </form>
          </ModalContent>
        </ModalOverlay>
      )}

      {/* Modal Transaction */}
      {showTransactionModal && currentMed && (
        <ModalOverlay>
          <ModalContent>
            <h2>Nouvelle Transaction pour {currentMed.name}</h2>
            <form onSubmit={handleTransactionSubmit}>
              <FormGroup>
                <label>Type de transaction</label>
                <SelectField name="type" value={transactionData.type} onChange={handleTransactionInputChange}>
                  <option value="restock">Réapprovisionnement (+ stock)</option>
                  <option value="dispense">Dispensation (- stock)</option>
                  <option value="adjust">Ajustement (valeur exacte)</option>
                </SelectField>
              </FormGroup>
              <FormGroup>
                <label>Quantité</label>
                <InputField type="number" name="quantity" value={transactionData.quantity} onChange={handleTransactionInputChange} required min="1"/>
              </FormGroup>
              <FormGroup>
                <label>Note (optionnel)</label>
                <InputField as="textarea" name="note" value={transactionData.note} onChange={handleTransactionInputChange} placeholder="Ex: Livraison fournisseur, correction inventaire..."/>
              </FormGroup>

              <ButtonGroup>
                <button type="button" onClick={()=>setShowTransactionModal(false)}>Annuler</button>
                <button type="submit">Enregistrer</button>
              </ButtonGroup>
            </form>
          </ModalContent>
        </ModalOverlay>
      )}
    </MedicationsContainer>
  );
};

export default Medications;
