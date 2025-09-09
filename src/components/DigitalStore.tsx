import React, { useState, useEffect } from 'react';
import { 
  X, 
  Star, 
  Phone, 
  MessageCircle, 
  MapPin, 
  Clock, 
  Navigation,
  ShoppingCart,
  Heart,
  Share2,
  Tag,
  Calendar,
  Euro,
  Package,
  Zap,
  Award,
  Users,
  CheckCircle
} from 'lucide-react';
import { Business, Article } from '../types';
import { storageManager } from '../lib/storage';
import { openGoogleMapsDirections, calculateDistance, formatDistance } from '../utils/directions';

interface DigitalStoreProps {
  isOpen: boolean;
  onClose: () => void;
  business: Business | null;
  userLocation?: { lat: number; lng: number } | null;
}

const DigitalStore: React.FC<DigitalStoreProps> = ({
  isOpen,
  onClose,
  business,
  userLocation
}) => {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showContactModal, setShowContactModal] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (business) {
      // Carica prodotti dal storage
      const businessProducts = storageManager.getBusinessProducts(business.id);
      setProducts(businessProducts);
    }
  }, [business]);

  if (!isOpen || !business) return null;

  // Mock products se non ci sono prodotti salvati
  const mockProducts = products.length === 0 ? [
    {
      id: 'mock-1',
      title: 'Servizio Premium',
      description: 'Il nostro servizio di punta con qualità garantita e assistenza completa.',
      price: 49.99,
      image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'Servizi',
      available: true,
      offer: {
        discountPrice: 39.99,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        isActive: true
      }
    },
    {
      id: 'mock-2',
      title: 'Consulenza Specializzata',
      description: 'Consulenza personalizzata con esperti del settore per le tue esigenze specifiche.',
      price: 89.99,
      image: 'https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'Consulenza',
      available: true
    }
  ] : products;

  const allProducts = mockProducts;
  const categories = ['all', ...new Set(allProducts.map(p => p.category))];
  
  const filteredProducts = selectedCategory === 'all' 
    ? allProducts 
    : allProducts.filter(p => p.category === selectedCategory);

  const distance = userLocation ? calculateDistance(userLocation, business.coordinates) : null;

  const isOfferActive = (offer: any) => {
    if (!offer) return false;
    const now = new Date();
    const start = new Date(offer.startDate);
    const end = new Date(offer.endDate);
    return now >= start && now <= end;
  };

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleGetDirections = () => {
    openGoogleMapsDirections(business, userLocation);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: business.name,
        text: business.description,
        url: window.location.href
      });
    } else {
      // Fallback per browser che non supportano Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('Link copiato negli appunti!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full h-full sm:max-w-6xl sm:w-full sm:max-h-[95vh] sm:h-auto overflow-hidden">
        {/* Header con immagine copertina */}
        <div className="relative">
          <div className="h-48 sm:h-64 bg-gradient-to-r from-orange-400 to-orange-600 relative overflow-hidden">
            <img 
              src={business.image} 
              alt={business.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40"></div>
            
            {/* Pulsanti azione header */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={handleShare}
                className="w-10 h-10 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                title="Condividi"
              >
                <Share2 className="w-5 h-5 text-white" />
              </button>
              <button
                onClick={onClose}
                className="w-10 h-10 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Badge e info overlay */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex items-end justify-between">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{business.name}</h1>
                  <div className="flex items-center gap-4 text-white/90">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="font-semibold">{business.rating}</span>
                      <span className="text-sm">({business.reviewCount} recensioni)</span>
                    </div>
                    {distance && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{formatDistance(distance)}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {business.featured && (
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    In Evidenza
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contenuto principale */}
        <div className="flex flex-col lg:flex-row h-[calc(100vh-200px)] sm:h-[calc(95vh-280px)]">
          {/* Sidebar info business */}
          <div className="w-full lg:w-80 bg-gray-50 border-b lg:border-r lg:border-b-0 border-gray-200 p-4 sm:p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Descrizione */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Chi Siamo</h3>
                <p className="text-gray-700 text-sm leading-relaxed">{business.description}</p>
              </div>

              {/* Informazioni contatto */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Informazioni</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{business.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{business.hours}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Package className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{allProducts.length} prodotti/servizi</span>
                  </div>
                </div>
              </div>

              {/* Pulsanti azione */}
              <div className="space-y-3">
                <button
                  onClick={handleGetDirections}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  Come Arrivare
                </button>
                
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${business.phone}`}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    Chiama
                  </a>
                  <a
                    href={`https://wa.me/${business.whatsapp?.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                </div>

                {business.appointmentBooking && (
                  <button
                    onClick={() => setShowContactModal(true)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Prenota Appuntamento
                  </button>
                )}
              </div>

              {/* Statistiche */}
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-3">Statistiche</h4>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-orange-600">{business.reviewCount}</div>
                    <div className="text-xs text-gray-600">Recensioni</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{allProducts.length}</div>
                    <div className="text-xs text-gray-600">Prodotti</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Area prodotti */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 sm:p-6">
              {/* Header prodotti */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                    Prodotti e Servizi
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Scopri la nostra selezione di {allProducts.length} prodotti
                  </p>
                </div>

                {/* Filtri categoria */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        selectedCategory === category
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category === 'all' ? 'Tutti' : category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lista prodotti */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nessun prodotto disponibile</h3>
                  <p className="text-gray-600">
                    {selectedCategory === 'all' 
                      ? 'Questa attività non ha ancora caricato prodotti o servizi.'
                      : `Nessun prodotto nella categoria "${selectedCategory}".`
                    }
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => {
                    const hasActiveOffer = product.offer && isOfferActive(product.offer);
                    const isFavorite = favorites.includes(product.id);
                    
                    return (
                      <div key={product.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 group">
                        <div className="relative">
                          <img
                            src={product.image}
                            alt={product.title}
                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          
                          {/* Badge offerta */}
                          {hasActiveOffer && (
                            <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                              <Zap className="w-3 h-3" />
                              OFFERTA
                            </div>
                          )}
                          
                          {/* Pulsante preferiti */}
                          <button
                            onClick={() => toggleFavorite(product.id)}
                            className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full flex items-center justify-center transition-colors"
                          >
                            <Heart className={`w-4 h-4 ${isFavorite ? 'text-red-500 fill-current' : 'text-gray-600'}`} />
                          </button>

                          {/* Badge disponibilità */}
                          <div className="absolute bottom-3 right-3">
                            {product.available ? (
                              <div className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Disponibile
                              </div>
                            ) : (
                              <div className="bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                                Non Disponibile
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-gray-900 text-lg line-clamp-1">{product.title}</h3>
                            {product.category && (
                              <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium whitespace-nowrap ml-2">
                                {product.category}
                              </span>
                            )}
                          </div>
                          
                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {hasActiveOffer ? (
                                <>
                                  <span className="text-xl font-bold text-red-600">
                                    €{product.offer.discountPrice.toFixed(2)}
                                  </span>
                                  <span className="text-sm text-gray-500 line-through">
                                    €{product.price.toFixed(2)}
                                  </span>
                                  <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                                    -{Math.round(((product.price - product.offer.discountPrice) / product.price) * 100)}%
                                  </span>
                                </>
                              ) : (
                                <span className="text-xl font-bold text-gray-900">
                                  €{product.price.toFixed(2)}
                                </span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setShowContactModal(true)}
                                disabled={!product.available}
                                className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                              >
                                <MessageCircle className="w-4 h-4" />
                                Contatta
                              </button>
                            </div>
                          </div>

                          {/* Info offerta */}
                          {hasActiveOffer && (
                            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg">
                              <div className="flex items-center gap-2 text-red-700 text-xs">
                                <Tag className="w-3 h-3" />
                                <span>
                                  Offerta valida fino al {new Date(product.offer.endDate).toLocaleDateString('it-IT')}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal contatto */}
        {showContactModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">Contatta {business.name}</h3>
                  <button
                    onClick={() => setShowContactModal(false)}
                    className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <p className="text-gray-600 mb-6">
                  Scegli il metodo di contatto che preferisci per richiedere informazioni o prenotare.
                </p>
                
                <div className="space-y-3">
                  <a
                    href={`tel:${business.phone}`}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Chiama Ora
                  </a>
                  
                  <a
                    href={`https://wa.me/${business.whatsapp?.replace(/[^0-9]/g, '')}?text=Ciao! Sono interessato ai vostri prodotti/servizi.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Scrivi su WhatsApp
                  </a>
                  
                  {business.appointmentBooking && (
                    <button className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Prenota Online
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DigitalStore;