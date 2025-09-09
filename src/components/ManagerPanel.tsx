import React, { useState, useEffect } from 'react';
import { 
  Crown, 
  Users, 
  Building2, 
  MessageSquare, 
  Settings, 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  X,
  Search,
  Filter,
  Eye,
  Ban,
  CheckCircle,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Star,
  Phone,
  Mail,
  MapPin,
  Clock,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { User, Business, Comment, AdminStats, Category } from '../types';
import { storageManager, useStorageData } from '../lib/storage';

interface ManagerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
}

const ManagerPanel: React.FC<ManagerPanelProps> = ({ 
  isOpen, 
  onClose, 
  currentUser
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'businesses' | 'categories' | 'settings'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'banned' | 'pending'>('all');
  
  // State management for real-time updates
  const [users, setUsers] = useState<User[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  // Usa il sistema di storage con aggiornamenti in tempo reale
  const [allUsers] = useStorageData('borgo_users', []);
  const [allBusinesses] = useStorageData('borgo_businesses', []);
  const [allCategories] = useStorageData('borgo_categories', []);
  const [allComments] = useStorageData('borgo_comments', []);

  // Calcola statistiche in tempo reale
  const stats = storageManager.getStats();

  const [categories, setCategories] = useState<Category[]>([
    { id: 'restaurant', name: 'Ristorazione', icon: <Building2 className="w-5 h-5" />, color: 'bg-orange-400' },
    { id: 'shopping', name: 'Shopping', icon: <Building2 className="w-5 h-5" />, color: 'bg-orange-300' },
    { id: 'services', name: 'Servizi', icon: <Building2 className="w-5 h-5" />, color: 'bg-orange-500' },
    { id: 'wellness', name: 'Benessere', icon: <Building2 className="w-5 h-5" />, color: 'bg-orange-200' },
    { id: 'professional', name: 'Professionisti', icon: <Building2 className="w-5 h-5" />, color: 'bg-orange-600' },
    { id: 'culture', name: 'Cultura', icon: <Building2 className="w-5 h-5" />, color: 'bg-orange-100' },
  ]);
  
  // Edit states
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showAddForm, setShowAddForm] = useState<'user' | 'business' | 'category' | null>(null);

  // Load data from localStorage on component mount
  useEffect(() => {
    if (isOpen) {
      const savedBusinesses = JSON.parse(localStorage.getItem('borgo_businesses') || '[]');
      setBusinesses(savedBusinesses);
      
      const savedUsers = JSON.parse(localStorage.getItem('borgo_users') || '[]');
      setUsers(savedUsers);
      
      // Load categories from localStorage
      const savedCategories = JSON.parse(localStorage.getItem('borgo_categories') || '[]');
      if (savedCategories.length > 0) {
        setCategories(savedCategories);
      }
    }
  }, [isOpen]);

  if (!isOpen || currentUser.user_type !== 'manager') return null;

  const handleAddUser = (userData: Partial<User>) => {
    const newUser = {
      id: Date.now().toString(),
      ...userData,
      created_at: new Date().toISOString(),
      is_banned: false
    };
    
    // Save to localStorage with password for login
    const savedUsers = JSON.parse(localStorage.getItem('borgo_users') || '[]');
    savedUsers.push({ ...newUser, password: 'password123' });
    localStorage.setItem('borgo_users', JSON.stringify(savedUsers));
    
    setUsers([...users, newUser as User]);
    setShowAddForm(null);
    alert('Utente aggiunto con successo!');
  };

  const handleUpdateUser = (userId: string, updates: Partial<User>) => {
    const updatedUsers = users.map(user => 
      user.id === userId ? { ...user, ...updates } : user
    );
    setUsers(updatedUsers);
    
    // Update localStorage
    const savedUsers = JSON.parse(localStorage.getItem('borgo_users') || '[]');
    const updatedSavedUsers = savedUsers.map((user: any) => 
      user.id === userId ? { ...user, ...updates } : user
    );
    localStorage.setItem('borgo_users', JSON.stringify(updatedSavedUsers));
    
    setEditingUser(null);
    alert('Utente modificato con successo!');
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('Sei sicuro di voler eliminare questo utente?')) {
      const updatedUsers = users.filter(user => user.id !== userId);
      setUsers(updatedUsers);
      
      // Update localStorage
      const savedUsers = JSON.parse(localStorage.getItem('borgo_users') || '[]');
      const updatedSavedUsers = savedUsers.filter((user: any) => user.id !== userId);
      localStorage.setItem('borgo_users', JSON.stringify(updatedSavedUsers));
      
      alert('Utente eliminato con successo!');
    }
  };

  const handleBanUser = (userId: string, reason: string) => {
    const updatedUsers = users.map(user => 
      user.id === userId ? { 
        ...user, 
        is_banned: true, 
        banned_reason: reason,
        banned_at: new Date().toISOString()
      } : user
    );
    setUsers(updatedUsers);
    
    // Update localStorage
    const savedUsers = JSON.parse(localStorage.getItem('borgo_users') || '[]');
    const updatedSavedUsers = savedUsers.map((user: any) => 
      user.id === userId ? { 
        ...user, 
        is_banned: true, 
        banned_reason: reason,
        banned_at: new Date().toISOString()
      } : user
    );
    localStorage.setItem('borgo_users', JSON.stringify(updatedSavedUsers));
    
    alert('Utente bannato con successo!');
  };

  const handleAddBusiness = (businessData: Partial<Business>) => {
    const newBusiness = {
      id: Date.now().toString(),
      name: businessData.name || '',
      category: businessData.category || '',
      description: businessData.description || '',
      image: businessData.image || 'https://images.pexels.com/photos/1395964/pexels-photo-1395964.jpeg?auto=compress&cs=tinysrgb&w=800',
      rating: 0,
      reviewCount: 0,
      phone: businessData.phone || '',
      whatsapp: businessData.whatsapp || '',
      address: businessData.address || '',
      hours: businessData.hours || '9:00-18:00',
      featured: businessData.featured || false,
      coordinates: businessData.coordinates || { lat: 45.4654, lng: 9.1859 },
      businessType: businessData.businessType || 'shop',
      appointmentBooking: businessData.appointmentBooking || false
    };
    
    const updatedBusinesses = [...businesses, newBusiness];
    setBusinesses(updatedBusinesses);
    
    // Save to localStorage
    const savedBusinesses = JSON.parse(localStorage.getItem('borgo_businesses') || '[]');
    savedBusinesses.push(newBusiness);
    localStorage.setItem('borgo_businesses', JSON.stringify(savedBusinesses));
    
    setShowAddForm(null);
    alert('Attività aggiunta con successo!');
  };

  const handleUpdateBusiness = (businessId: string, updates: Partial<Business>) => {
    const updatedBusinesses = businesses.map(business => 
      business.id === businessId ? { ...business, ...updates } : business
    );
    setBusinesses(updatedBusinesses);
    
    // Update localStorage
    const savedBusinesses = JSON.parse(localStorage.getItem('borgo_businesses') || '[]');
    const updatedSavedBusinesses = savedBusinesses.map((business: any) => 
      business.id === businessId ? { ...business, ...updates } : business
    );
    localStorage.setItem('borgo_businesses', JSON.stringify(updatedSavedBusinesses));
    
    setEditingBusiness(null);
    alert('Attività aggiornata con successo!');
  };

  const handleDeleteBusiness = (businessId: string) => {
    if (confirm('Sei sicuro di voler eliminare questa attività?')) {
      const updatedBusinesses = businesses.filter(business => business.id !== businessId);
      setBusinesses(updatedBusinesses);
      
      // Update localStorage
      const savedBusinesses = JSON.parse(localStorage.getItem('borgo_businesses') || '[]');
      const updatedSavedBusinesses = savedBusinesses.filter((business: any) => business.id !== businessId);
      localStorage.setItem('borgo_businesses', JSON.stringify(updatedSavedBusinesses));
      
      alert('Attività eliminata con successo!');
    }
  };

  const handleAddCategory = (categoryData: Partial<Category>) => {
    const newCategory = {
      id: categoryData.name?.toLowerCase().replace(/\s+/g, '-') || Date.now().toString(),
      name: categoryData.name || '',
      icon: <Building2 className="w-5 h-5" />,
      color: categoryData.color || 'bg-gray-400'
    };
    
    const updatedCategories = [...categories, newCategory];
    setCategories(updatedCategories);
    localStorage.setItem('borgo_categories', JSON.stringify(updatedCategories));
    
    setShowAddForm(null);
    alert('Categoria aggiunta con successo!');
  };

  const handleUpdateCategory = (categoryId: string, updates: Partial<Category>) => {
    const updatedCategories = categories.map(category => 
      category.id === categoryId ? { ...category, ...updates } : category
    );
    setCategories(updatedCategories);
    localStorage.setItem('borgo_categories', JSON.stringify(updatedCategories));
    
    setEditingCategory(null);
    alert('Categoria aggiornata con successo!');
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (confirm('Sei sicuro di voler eliminare questa categoria?')) {
      const updatedCategories = categories.filter(category => category.id !== categoryId);
      setCategories(updatedCategories);
      localStorage.setItem('borgo_categories', JSON.stringify(updatedCategories));
      
      alert('Categoria eliminata con successo!');
    }
  };

  // Export/Import data
  const handleExportData = () => {
    const data = storageManager.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `borgo-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        storageManager.importData(data);
        alert('Dati importati con successo!');
      } catch (error) {
        alert('Errore durante l\'importazione dei dati');
      }
    };
    reader.readAsText(file);
  };

  const handleToggleFeatured = (businessId: string, featured: boolean) => {
    handleUpdateBusiness(businessId, { featured });
  };

  // Filter functions
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'banned' && user.is_banned) ||
      (filterStatus === 'active' && !user.is_banned);
    
    return matchesSearch && matchesFilter;
  });

  const filteredBusinesses = businesses.filter(business => {
    const matchesSearch = !searchTerm || 
      business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const filteredCategories = allCategories.filter((category: any) => {
    const matchesSearch = !searchTerm || 
      category.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const filteredComments = allComments.filter((comment: any) => {
    const matchesSearch = !searchTerm || 
      comment.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comment.user_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'flagged' && comment.is_flagged);
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full h-full sm:max-w-7xl sm:w-full sm:max-h-[95vh] sm:h-auto overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <Crown className="w-6 h-6 text-yellow-300" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-bold">Pannello Manager</h2>
                <p className="text-purple-100 text-sm sm:text-base">Controllo completo della piattaforma</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row h-[calc(100vh-80px)] sm:h-[calc(95vh-120px)]">
          {/* Sidebar */}
          <div className="w-full sm:w-64 bg-gray-50 border-b sm:border-r sm:border-b-0 border-gray-200 p-3 sm:p-4 overflow-x-auto sm:overflow-x-visible">
            <nav className="flex sm:flex-col space-x-2 sm:space-x-0 sm:space-y-2 min-w-max sm:min-w-0">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex-shrink-0 sm:w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === 'dashboard'
                    ? 'bg-purple-100 text-purple-700 border border-purple-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <TrendingUp className="w-5 h-5" />
                <span className="whitespace-nowrap">Dashboard</span>
              </button>
              
              <button
                onClick={() => setActiveTab('users')}
                className={`flex-shrink-0 sm:w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === 'users'
                    ? 'bg-purple-100 text-purple-700 border border-purple-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="whitespace-nowrap">Utenti ({users.length})</span>
              </button>
              
              <button
                onClick={() => setActiveTab('businesses')}
                className={`flex-shrink-0 sm:w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === 'businesses'
                    ? 'bg-purple-100 text-purple-700 border border-purple-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Building2 className="w-5 h-5" />
                <span className="whitespace-nowrap">Attività ({businesses.length})</span>
              </button>
              
              <button
                onClick={() => setActiveTab('categories')}
                className={`flex-shrink-0 sm:w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  activeTab === 'categories'
                    ? 'bg-purple-100 text-purple-700 border border-purple-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings className="w-5 h-5" />
                <span className="whitespace-nowrap">Categorie ({categories.length})</span>
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6">
            {/* Dashboard */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Panoramica Piattaforma</h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                  <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-600">Utenti Totali</p>
                        <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.total_users}</p>
                      </div>
                      <Users className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-600">Attività</p>
                        <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.total_businesses}</p>
                      </div>
                      <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-600">Bannati</p>
                        <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.banned_users}</p>
                      </div>
                      <Ban className="w-6 h-6 sm:w-8 sm:h-8 text-red-500" />
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-600">In Evidenza</p>
                        <p className="text-xl sm:text-3xl font-bold text-gray-900">{stats.featured_businesses}</p>
                      </div>
                      <Star className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 sm:p-6">
                  <h4 className="font-semibold text-purple-900 mb-4">Azioni Rapide</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <button
                      onClick={() => setShowAddForm('user')}
                      className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4 text-left transition-colors"
                    >
                      <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 mb-2" />
                      <h5 className="font-medium text-gray-900 text-sm sm:text-base">Aggiungi Utente</h5>
                      <p className="text-xs sm:text-sm text-gray-600">Crea nuovo account utente</p>
                    </button>
                    
                    <button
                      onClick={() => setShowAddForm('business')}
                      className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4 text-left transition-colors"
                    >
                      <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 mb-2" />
                      <h5 className="font-medium text-gray-900 text-sm sm:text-base">Aggiungi Attività</h5>
                      <p className="text-xs sm:text-sm text-gray-600">Registra nuova attività</p>
                    </button>
                    
                    <button
                      onClick={() => setShowAddForm('category')}
                      className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-3 sm:p-4 text-left transition-colors"
                    >
                      <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 mb-2" />
                      <h5 className="font-medium text-gray-900 text-sm sm:text-base">Aggiungi Categoria</h5>
                      <p className="text-xs sm:text-sm text-gray-600">Crea nuova categoria</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Users Management */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Gestione Utenti</h3>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Cerca utenti..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full sm:w-auto pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm"
                      />
                    </div>
                    
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value as any)}
                      className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm"
                    >
                      <option value="all">Tutti</option>
                      <option value="active">Attivi</option>
                      <option value="banned">Bannati</option>
                    </select>
                    
                    <button
                      onClick={() => setShowAddForm('user')}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      Aggiungi Utente
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 px-4 font-medium text-gray-900 text-sm">Utente</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900 text-sm">Tipo</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900 text-sm">Registrato</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-900 text-sm">Stato</th>
                          <th className="text-right py-3 px-4 font-medium text-gray-900 text-sm">Azioni</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                  <span className="text-gray-600 font-medium text-sm">
                                    {user.name?.charAt(0) || user.email.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900 text-sm">{user.name || 'Nome non disponibile'}</p>
                                  <p className="text-xs text-gray-600">{user.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                user.user_type === 'business_owner' 
                                  ? 'bg-orange-100 text-orange-700'
                                  : user.user_type === 'admin'
                                  ? 'bg-red-100 text-red-700'
                                  : user.user_type === 'manager'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {user.user_type === 'business_owner' ? 'Business' : 
                                 user.user_type === 'admin' ? 'Admin' : 
                                 user.user_type === 'manager' ? 'Manager' : 'Cliente'}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-600">
                              {new Date(user.created_at).toLocaleDateString('it-IT')}
                            </td>
                            <td className="py-4 px-4">
                              {user.is_banned ? (
                                <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                                  Bannato
                                </span>
                              ) : (
                                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                  Attivo
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setEditingUser(user)}
                                  className="text-blue-600 hover:text-blue-800 p-1 transition-colors"
                                  title="Modifica utente"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                {!user.is_banned && user.user_type !== 'admin' && user.user_type !== 'manager' && (
                                  <button
                                    onClick={() => {
                                      const reason = prompt('Motivo del ban:');
                                      if (reason) handleBanUser(user.id, reason);
                                    }}
                                    className="text-orange-600 hover:text-orange-800 p-1 transition-colors"
                                    title="Banna utente"
                                  >
                                    <Ban className="w-4 h-4" />
                                  </button>
                                )}
                                {user.user_type !== 'admin' && user.user_type !== 'manager' && (
                                  <button
                                    onClick={() => handleDeleteUser(user.id)}
                                    className="text-red-600 hover:text-red-800 p-1 transition-colors"
                                    title="Elimina utente"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Businesses Management */}
            {activeTab === 'businesses' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Gestione Attività</h3>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Cerca attività..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full sm:w-auto pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent text-sm"
                      />
                    </div>
                    
                    <button
                      onClick={() => setShowAddForm('business')}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      Aggiungi Attività
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {filteredBusinesses.map((business) => (
                    <div key={business.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                      <img 
                        src={business.image} 
                        alt={business.name}
                        className="w-full h-32 sm:h-48 object-cover"
                      />
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 text-sm sm:text-base line-clamp-1">{business.name}</h4>
                          {business.featured && (
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                              ⭐ Featured
                            </span>
                          )}
                        </div>
                        
                        <p className="text-xs sm:text-sm text-gray-600 mb-2 line-clamp-2">{business.description}</p>
                        
                        <div className="flex items-center gap-2 mb-3 text-xs text-gray-500">
                          <MapPin className="w-3 h-3" />
                          <span className="line-clamp-1">{business.address}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-medium">{business.rating}</span>
                            <span className="text-xs text-gray-500">({business.reviewCount})</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingBusiness(business)}
                              className="text-blue-600 hover:text-blue-800 p-1 transition-colors"
                              title="Modifica attività"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteBusiness(business.id)}
                              className="text-red-600 hover:text-red-800 p-1 transition-colors"
                              title="Elimina attività"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Categories Management */}
            {activeTab === 'categories' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Gestione Categorie</h3>
                  
                  <button
                    onClick={() => setShowAddForm('category')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    Aggiungi Categoria
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {categories.map((category) => (
                    <div key={category.id} className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${category.color} rounded-lg flex items-center justify-center`}>
                            {category.icon}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">{category.name}</h4>
                            <p className="text-xs text-gray-500">ID: {category.id}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingCategory(category)}
                            className="text-blue-600 hover:text-blue-800 p-1 transition-colors"
                            title="Modifica categoria"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(category.id)}
                            className="text-red-600 hover:text-red-800 p-1 transition-colors"
                            title="Elimina categoria"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-600">
                        Attività: {businesses.filter(b => b.category === category.id).length}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Modals */}
        {showAddForm === 'user' && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Aggiungi Nuovo Utente</h3>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleAddUser({
                    name: formData.get('name') as string,
                    email: formData.get('email') as string,
                    user_type: formData.get('user_type') as 'customer' | 'business_owner'
                  });
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                      <input
                        type="text"
                        name="name"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tipo Utente</label>
                      <select
                        name="user_type"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="customer">Cliente</option>
                        <option value="business_owner">Business Owner</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annulla
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Aggiungi Utente
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {editingUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Modifica Utente</h3>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleUpdateUser(editingUser.id, {
                    name: formData.get('name') as string,
                    email: formData.get('email') as string,
                    user_type: formData.get('user_type') as 'customer' | 'business_owner'
                  });
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                      <input
                        type="text"
                        name="name"
                        defaultValue={editingUser.name}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        defaultValue={editingUser.email}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tipo Utente</label>
                      <select
                        name="user_type"
                        defaultValue={editingUser.user_type}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="customer">Cliente</option>
                        <option value="business_owner">Business Owner</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annulla
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Salva Modifiche
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {showAddForm === 'business' && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Aggiungi Nuova Attività</h3>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleAddBusiness({
                    name: formData.get('name') as string,
                    category: formData.get('category') as string,
                    description: formData.get('description') as string,
                    phone: formData.get('phone') as string,
                    whatsapp: formData.get('whatsapp') as string,
                    address: formData.get('address') as string,
                    hours: formData.get('hours') as string,
                    image: formData.get('image') as string,
                    featured: formData.get('featured') === 'on',
                    businessType: formData.get('businessType') as 'shop' | 'professional' | 'service'
                  });
                }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome Attività</label>
                      <input
                        type="text"
                        name="name"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                      <select
                        name="category"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="">Seleziona categoria</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Descrizione</label>
                      <textarea
                        name="description"
                        rows={3}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Telefono</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp</label>
                      <input
                        type="tel"
                        name="whatsapp"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Indirizzo</label>
                      <input
                        type="text"
                        name="address"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Orari</label>
                      <input
                        type="text"
                        name="hours"
                        placeholder="9:00-18:00"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tipo Attività</label>
                      <select
                        name="businessType"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="shop">Negozio</option>
                        <option value="professional">Professionista</option>
                        <option value="service">Servizio</option>
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">URL Immagine</label>
                      <input
                        type="url"
                        name="image"
                        placeholder="https://esempio.com/immagine.jpg"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          name="featured"
                          className="rounded border-gray-300 text-purple-500 focus:ring-purple-400"
                        />
                        <span className="text-sm font-medium text-gray-700">Attività in evidenza</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annulla
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Aggiungi Attività
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {editingBusiness && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Modifica Attività</h3>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleUpdateBusiness(editingBusiness.id, {
                    name: formData.get('name') as string,
                    category: formData.get('category') as string,
                    description: formData.get('description') as string,
                    phone: formData.get('phone') as string,
                    whatsapp: formData.get('whatsapp') as string,
                    address: formData.get('address') as string,
                    hours: formData.get('hours') as string,
                    image: formData.get('image') as string,
                    featured: formData.get('featured') === 'on',
                    businessType: formData.get('businessType') as 'shop' | 'professional' | 'service'
                  });
                }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome Attività</label>
                      <input
                        type="text"
                        name="name"
                        defaultValue={editingBusiness.name}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                      <select
                        name="category"
                        defaultValue={editingBusiness.category}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Descrizione</label>
                      <textarea
                        name="description"
                        rows={3}
                        defaultValue={editingBusiness.description}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Telefono</label>
                      <input
                        type="tel"
                        name="phone"
                        defaultValue={editingBusiness.phone}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp</label>
                      <input
                        type="tel"
                        name="whatsapp"
                        defaultValue={editingBusiness.whatsapp}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Indirizzo</label>
                      <input
                        type="text"
                        name="address"
                        defaultValue={editingBusiness.address}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Orari</label>
                      <input
                        type="text"
                        name="hours"
                        defaultValue={editingBusiness.hours}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tipo Attività</label>
                      <select
                        name="businessType"
                        defaultValue={editingBusiness.businessType}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="shop">Negozio</option>
                        <option value="professional">Professionista</option>
                        <option value="service">Servizio</option>
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">URL Immagine</label>
                      <input
                        type="url"
                        name="image"
                        defaultValue={editingBusiness.image}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          name="featured"
                          defaultChecked={editingBusiness.featured}
                          className="rounded border-gray-300 text-purple-500 focus:ring-purple-400"
                        />
                        <span className="text-sm font-medium text-gray-700">Attività in evidenza</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setEditingBusiness(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annulla
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Salva Modifiche
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {showAddForm === 'category' && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Aggiungi Nuova Categoria</h3>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleAddCategory({
                    name: formData.get('name') as string,
                    color: formData.get('color') as string
                  });
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome Categoria</label>
                      <input
                        type="text"
                        name="name"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Colore</label>
                      <select
                        name="color"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="bg-orange-400">Arancione</option>
                        <option value="bg-blue-400">Blu</option>
                        <option value="bg-green-400">Verde</option>
                        <option value="bg-purple-400">Viola</option>
                        <option value="bg-red-400">Rosso</option>
                        <option value="bg-yellow-400">Giallo</option>
                        <option value="bg-pink-400">Rosa</option>
                        <option value="bg-indigo-400">Indaco</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annulla
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Aggiungi Categoria
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {editingCategory && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Modifica Categoria</h3>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.target as HTMLFormElement);
                  handleUpdateCategory(editingCategory.id, {
                    name: formData.get('name') as string,
                    color: formData.get('color') as string
                  });
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nome Categoria</label>
                      <input
                        type="text"
                        name="name"
                        defaultValue={editingCategory.name}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Colore</label>
                      <select
                        name="color"
                        defaultValue={editingCategory.color}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-400 focus:border-transparent"
                      >
                        <option value="bg-orange-400">Arancione</option>
                        <option value="bg-blue-400">Blu</option>
                        <option value="bg-green-400">Verde</option>
                        <option value="bg-purple-400">Viola</option>
                        <option value="bg-red-400">Rosso</option>
                        <option value="bg-yellow-400">Giallo</option>
                        <option value="bg-pink-400">Rosa</option>
                        <option value="bg-indigo-400">Indaco</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annulla
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Salva Modifiche
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerPanel;