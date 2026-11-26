import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';
import { API_URL, PROPERTY_IMAGES } from './api/config';
import Header from './components/Header';
import LoginModal from './components/LoginModal';
import HomePage from './pages/HomePage';
import ListingsPage from './pages/ListingsPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import OwnerLayout from './pages/owner/OwnerLayout';
import OwnerDashboardHome from './pages/owner/OwnerDashboardHome';
import OwnerProperties from './pages/owner/OwnerProperties';
import OwnerReservations from './pages/owner/OwnerReservations';
import OwnerRevenues from './pages/owner/OwnerRevenues';
import OwnerProfile from './pages/owner/OwnerProfile';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardHome from './pages/admin/AdminDashboardHome';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProperties from './pages/admin/AdminProperties';
import AdminReservations from './pages/admin/AdminReservations';
import AdminReclamations from './pages/admin/AdminReclamations';
import AdminCategories from './pages/admin/AdminCategories';
import AdminSettings from './pages/admin/AdminSettings';

const CHART_DATA = {
  '6m': {
    months: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
    line: '18,118 76,92 134,104 192,68 250,82 308,42',
    area: '18,118 76,92 134,104 192,68 250,82 308,42 308,142 18,142',
  },
  '12m': {
    months: ['Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'],
    line: '18,108 76,78 134,86 192,52 250,64 308,28',
    area: '18,108 76,78 134,86 192,52 250,64 308,28 308,142 18,142',
  },
};

const getOwnerStorageKey = (currentUser) =>
  `dari_owner_listings_${currentUser?.id || currentUser?.email || 'default'}`;

export default function App() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const [cityFilter, setCityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [favorites, setFavorites] = useState([]);

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('dari_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(
    () => localStorage.getItem('dari_token') || ''
  );
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeView, setActiveView] = useState('public');
  const [publicPage, setPublicPage] = useState('home');
  const [ownerTab, setOwnerTab] = useState('dashboard');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [ownerSearch, setOwnerSearch] = useState('');

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [activeTab, setActiveTab] = useState('description');
  const [rentalMode, setRentalMode] = useState('daily');
  const [bookingStart, setBookingStart] = useState('2026-12-10');
  const [bookingEnd, setBookingEnd] = useState('2026-12-13');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingErr, setBookingErr] = useState('');

  const [ownerListings, setOwnerListings] = useState([]);
  const [ownerRequests, setOwnerRequests] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProp, setNewProp] = useState({
    title: '',
    city: '',
    type: 'appartement',
    price_per_night: '',
    images: [],
  });

  const [adminProperties, setAdminProperties] = useState([]);
  const [adminReservations, setAdminReservations] = useState([]);
  const [chartPeriod, setChartPeriod] = useState('6m');

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const goToHomePage = () => {
    setSelectedProperty(null);
    setActiveView('public');
    setPublicPage('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToListingsPage = () => {
    setSelectedProperty(null);
    setActiveView('public');
    setPublicPage('listings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveOwnerListingsCache = (list, currentUser = user) => {
    try {
      localStorage.setItem(getOwnerStorageKey(currentUser), JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  };

  const readOwnerListingsCache = (currentUser = user) => {
    try {
      const raw = localStorage.getItem(getOwnerStorageKey(currentUser));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  };

  const fetchProperties = async (params = {}) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/properties`, { params });
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setProperties(data);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const openPropertyDetail = async (prop) => {
    setSelectedProperty(prop);
    setActiveImage(
      prop.image || PROPERTY_IMAGES[prop.type] || PROPERTY_IMAGES.appartement
    );
    setActiveTab('description');
    setRentalMode('daily');
    setBookingMsg('');
    setBookingErr('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await axios.get(`${API_URL}/properties/${prop.id}`);
      const fullProp = res.data.data || res.data;
      setSelectedProperty(fullProp);
      setActiveImage(
        fullProp.image ||
          PROPERTY_IMAGES[fullProp.type] ||
          PROPERTY_IMAGES.appartement
      );
    } catch {
      // Garde les données de la carte si besoin
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (cityFilter.trim()) params.city = cityFilter.trim();
    if (typeFilter) params.type = typeFilter;
    if (checkIn) params.check_in = checkIn;
    if (checkOut) params.check_out = checkOut;
    setSelectedProperty(null);
    setActiveView('public');
    setPublicPage('listings');
    fetchProperties(params);
  };

  const handleResetFilters = () => {
    setCityFilter('');
    setTypeFilter('');
    setCheckIn('');
    setCheckOut('');
    setSelectedProperty(null);
    setActiveView('public');
    setPublicPage('home');
    fetchProperties();
  };

  const handleToggleFavorite = (e, id) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await axios.post(`${API_URL}/login`, { email, password });
      const rawUser = res.data.user || res.data.data?.user || res.data;
      const normalizedRole = String(rawUser?.role || '')
        .toLowerCase()
        .trim();
      const loggedUser = { ...rawUser, role: normalizedRole };
      const accessToken =
        res.data.token || res.data.access_token || res.data.data?.token || '';

      setUser(loggedUser);
      setToken(accessToken);
      localStorage.setItem('dari_user', JSON.stringify(loggedUser));
      localStorage.setItem('dari_token', accessToken);
      setShowLoginModal(false);
      setEmail('');
      setPassword('');

      if (normalizedRole === 'admin') {
        setActiveView('admin');
        setAdminTab('dashboard');
        fetchAdminData(accessToken);
      } else if (normalizedRole === 'owner') {
        setActiveView('owner');
        setOwnerTab('dashboard');
        fetchOwnerData(accessToken, loggedUser);
      } else {
        setActiveView('public');
      }
    } catch (err) {
      setAuthError(
        err.response?.data?.message || 'Email ou mot de passe incorrect.'
      );
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await axios.post(`${API_URL}/logout`, {}, { headers: authHeaders });
      }
    } catch {
      // Ignore si token expiré
    }
    setUser(null);
    setToken('');
    setOwnerSearch('');
    localStorage.removeItem('dari_user');
    localStorage.removeItem('dari_token');
    setActiveView('public');
    setPublicPage('home');
    setSelectedProperty(null);
  };

  const fetchOwnerData = async (currentToken = token, currentUser = user) => {
    const headers = currentToken
      ? { Authorization: `Bearer ${currentToken}` }
      : {};
    const cached = readOwnerListingsCache(currentUser);
    if (cached && cached.length > 0) {
      setOwnerListings(cached);
    }

    try {
      const [propsRes, reqRes] = await Promise.all([
        axios.get(`${API_URL}/owner/properties`, { headers }),
        axios.get(`${API_URL}/owner/reservations`, { headers }),
      ]);
      const apiProps = Array.isArray(propsRes.data)
        ? propsRes.data
        : propsRes.data.data || [];

      if (apiProps.length > 0) {
        setOwnerListings(apiProps);
        saveOwnerListingsCache(apiProps, currentUser);
      } else if (cached && cached.length > 0) {
        setOwnerListings(cached);
      } else {
        setOwnerListings([]);
      }

      setOwnerRequests(
        Array.isArray(reqRes.data) ? reqRes.data : reqRes.data.data || []
      );
    } catch {
      if (!cached) {
        setOwnerListings([]);
      }
      setOwnerRequests([]);
    }
  };

  const handleAddProperty = async (e, uploadedUrls = []) => {
    e.preventDefault();
    const titleVal = (newProp?.title || '').trim();
    const cityVal = (newProp?.city || '').trim();
    const typeVal = newProp?.type || 'appartement';
    const priceVal = Number(newProp?.price_per_night || 0);
    const gallery =
      Array.isArray(uploadedUrls) && uploadedUrls.length > 0
        ? uploadedUrls
        : Array.isArray(newProp?.images) && newProp.images.length > 0
        ? newProp.images
        : [PROPERTY_IMAGES[typeVal] || PROPERTY_IMAGES.appartement];

    if (!titleVal || !cityVal) return;

    const fallbackItem = {
      id: `local-${Date.now()}`,
      title: titleVal,
      city: cityVal,
      type: typeVal,
      price_per_night: priceVal,
      image: gallery[0] || '',
      images: gallery,
      status: 'active',
      rating: 0,
      reviews_count: 0,
    };

    try {
      const res = await axios.post(
        `${API_URL}/owner/properties`,
        {
          title: titleVal,
          city: cityVal,
          type: typeVal,
          price_per_night: priceVal,
          image:
            gallery[0] || PROPERTY_IMAGES[typeVal] || PROPERTY_IMAGES.appartement,
          images: gallery,
          description: `Logement confortable à ${cityVal}`,
          address: cityVal,
          bedrooms: 2,
          bathrooms: 1,
          max_guests: 4,
        },
        { headers: authHeaders }
      );

      const createdFromApi = res.data?.data || res.data;
      const mergedItem =
        createdFromApi && (createdFromApi.id || createdFromApi.title)
          ? {
              ...fallbackItem,
              ...createdFromApi,
              images:
                Array.isArray(createdFromApi.images) &&
                createdFromApi.images.length > 0
                  ? createdFromApi.images
                  : gallery,
              image: createdFromApi.image || gallery[0] || '',
            }
          : fallbackItem;

      setOwnerListings((prev) => {
        const next = [mergedItem, ...prev];
        saveOwnerListingsCache(next);
        return next;
      });
    } catch {
      setOwnerListings((prev) => {
        const next = [fallbackItem, ...prev];
        saveOwnerListingsCache(next);
        return next;
      });
    }

    setNewProp({
      title: '',
      city: '',
      type: 'appartement',
      price_per_night: '',
      images: [],
    });
    setShowAddForm(false);
    fetchProperties();
  };

  const handleUpdateOwnerProperty = async (id, updatedData) => {
    setOwnerListings((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, ...updatedData } : item
      );
      saveOwnerListingsCache(next);
      return next;
    });

    try {
      await axios.put(`${API_URL}/owner/properties/${id}`, updatedData, {
        headers: authHeaders,
      });
      fetchProperties();
    } catch {
      // Géré côté UI
    }
  };

  const handleEditPrice = async (prop) => {
    const updatedPrice = window.prompt(
      'Nouveau prix par nuit (DH) :',
      prop.price_per_night
    );
    if (!updatedPrice || Number.isNaN(Number(updatedPrice))) return;
    await handleUpdateOwnerProperty(prop.id, {
      price_per_night: Number(updatedPrice),
    });
  };

  const handleToggleActive = async (prop) => {
    const currentlyActive =
      prop.status !== 'inactive' && prop.status !== 'rejected';
    const nextStatus = currentlyActive ? 'inactive' : 'active';

    setOwnerListings((prev) => {
      const next = prev.map((item) =>
        item.id === prop.id ? { ...item, status: nextStatus } : item
      );
      saveOwnerListingsCache(next);
      return next;
    });

    try {
      await axios.put(
        `${API_URL}/owner/properties/${prop.id}`,
        { status: nextStatus },
        { headers: authHeaders }
      );
      fetchProperties();
    } catch {
      // Géré côté UI
    }
  };

  const handleDeleteOwnerProperty = async (id) => {
    setOwnerListings((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveOwnerListingsCache(next);
      return next;
    });

    try {
      await axios.delete(`${API_URL}/owner/properties/${id}`, {
        headers: authHeaders,
      });
      fetchProperties();
    } catch {
      // Géré côté UI
    }
  };

  const handleReservationStatus = async (id, status) => {
    setOwnerRequests((prev) =>
      prev.map((item, idx) =>
        (item.id ?? `res-${idx}`) === id ? { ...item, status } : item
      )
    );

    try {
      await axios.patch(
        `${API_URL}/owner/reservations/${id}/status`,
        { status },
        { headers: authHeaders }
      );
      fetchOwnerData();
      if (activeView === 'admin') {
        fetchAdminData();
      }
    } catch {
      // Géré côté UI
    }
  };

  const fetchAdminData = async (currentToken = token) => {
    const headers = currentToken
      ? { Authorization: `Bearer ${currentToken}` }
      : {};
    try {
      const [propsRes, resList] = await Promise.all([
        axios.get(`${API_URL}/admin/properties`, { headers }),
        axios.get(`${API_URL}/admin/reservations`, { headers }),
      ]);
      setAdminProperties(
        Array.isArray(propsRes.data) ? propsRes.data : propsRes.data.data || []
      );
      setAdminReservations(
        Array.isArray(resList.data) ? resList.data : resList.data.data || []
      );
    } catch {
      setAdminProperties([]);
      setAdminReservations([]);
    }
  };

  const handleAdminPropertyStatus = async (id, status) => {
    try {
      await axios.patch(
        `${API_URL}/admin/properties/${id}/status`,
        { status },
        { headers: authHeaders }
      );
      fetchAdminData();
      fetchProperties();
    } catch {
      // Géré côté UI
    }
  };

  const handleAdminDeleteProperty = async (id) => {
    try {
      await axios.delete(`${API_URL}/admin/properties/${id}`, {
        headers: authHeaders,
      });
      fetchAdminData();
      fetchProperties();
    } catch {
      // Géré côté UI
    }
  };

  const handleSwitchView = (view) => {
    setSelectedProperty(null);
    setActiveView(view);
    if (view === 'owner') {
      setOwnerTab('dashboard');
      fetchOwnerData();
    } else if (view === 'admin') {
      setAdminTab('dashboard');
      fetchAdminData();
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setBookingMsg('');
    setBookingErr('');

    if (!token) {
      setBookingErr('Connectez-vous d’abord pour réserver ce logement.');
      setShowLoginModal(true);
      return;
    }

    setBookingLoading(true);
    try {
      await axios.post(
        `${API_URL}/reservations`,
        {
          property_id: selectedProperty.id,
          check_in: bookingStart,
          check_out: bookingEnd,
          guests_count: 2,
          rental_mode: rentalMode,
        },
        { headers: authHeaders }
      );
      setBookingMsg('Réservation envoyée avec succès !');
    } catch (err) {
      setBookingErr(
        err.response?.data?.message ||
          'Impossible de créer la réservation pour ces dates.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const computeNights = () => {
    if (!bookingStart || !bookingEnd) return 1;
    const start = new Date(bookingStart);
    const end = new Date(bookingEnd);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const nightsCount = computeNights();
  const unitPrice = selectedProperty
    ? Number(selectedProperty.price_per_night)
    : 0;
  const estimatedTotal =
    rentalMode === 'monthly' ? unitPrice * 25 : unitPrice * nightsCount;

  const ownerMonthlyRevenue = ownerRequests
    .filter((r) => r.status === 'confirmed')
    .reduce((acc, item) => acc + Number(item.total_price || 0), 0);

  if (activeView === 'admin' && user?.role === 'admin') {
    const pendingProps = adminProperties.filter(
      (p) => p.status === 'pending'
    ).length;

    return (
      <AdminLayout
        user={user}
        activeTab={adminTab}
        onSelectTab={setAdminTab}
        onLogout={handleLogout}
        onGoPublic={() => setActiveView('public')}
      >
        {adminTab === 'dashboard' && (
          <AdminDashboardHome
            propertiesCount={adminProperties.length}
            reservationsCount={adminReservations.length}
            pendingCount={pendingProps}
            chartPeriod={chartPeriod}
            setChartPeriod={setChartPeriod}
            currentChart={CHART_DATA[chartPeriod]}
            recentProperties={adminProperties}
            onUpdatePropertyStatus={handleAdminPropertyStatus}
            onGoProperties={() => setAdminTab('logements')}
          />
        )}

        {adminTab === 'utilisateurs' && <AdminUsers />}

        {adminTab === 'logements' && (
          <AdminProperties
            properties={adminProperties}
            onUpdatePropertyStatus={handleAdminPropertyStatus}
            onDeleteProperty={handleAdminDeleteProperty}
          />
        )}

        {adminTab === 'reservations' && (
          <AdminReservations
            reservations={adminReservations}
            onUpdateStatus={handleReservationStatus}
          />
        )}

        {adminTab === 'reclamations' && <AdminReclamations />}

        {adminTab === 'categories' && <AdminCategories />}

        {adminTab === 'parametres' && <AdminSettings />}
      </AdminLayout>
    );
  }

  if (activeView === 'owner' && user?.role === 'owner') {
    const query = ownerSearch.trim().toLowerCase();
    const filteredListings = query
      ? ownerListings.filter(
          (item) =>
            String(item.title || '').toLowerCase().includes(query) ||
            String(item.city || '').toLowerCase().includes(query)
        )
      : ownerListings;

    return (
      <OwnerLayout
        user={user}
        activeTab={ownerTab}
        onSelectTab={setOwnerTab}
        onLogout={handleLogout}
        onGoPublic={() => setActiveView('public')}
        searchQuery={ownerSearch}
        onSearchChange={setOwnerSearch}
      >
        {ownerTab === 'dashboard' && (
          <OwnerDashboardHome
            user={user}
            propertiesCount={ownerListings.length}
            reservationsCount={ownerRequests.length}
            monthlyRevenue={ownerMonthlyRevenue}
            recentReservations={ownerRequests}
            onOpenAddProperty={() => {
              setOwnerTab('logements');
              setShowAddForm(true);
            }}
            onGoProperties={() => setOwnerTab('logements')}
            onGoReservations={() => setOwnerTab('reservations')}
          />
        )}

        {ownerTab === 'logements' && (
          <OwnerProperties
            listings={filteredListings}
            showAddForm={showAddForm}
            onToggleAddForm={() => setShowAddForm((prev) => !prev)}
            newProp={newProp}
            setNewProp={setNewProp}
            onAddProperty={handleAddProperty}
            onEditPrice={handleEditPrice}
            onUpdateProperty={handleUpdateOwnerProperty}
            onDeleteProperty={handleDeleteOwnerProperty}
            onToggleActive={handleToggleActive}
          />
        )}

        {ownerTab === 'reservations' && (
          <OwnerReservations
            reservations={ownerRequests}
            onUpdateStatus={handleReservationStatus}
          />
        )}

        {ownerTab === 'revenus' && (
          <OwnerRevenues
            monthlyRevenue={ownerMonthlyRevenue}
            reservationsCount={ownerRequests.length}
            reservations={ownerRequests}
          />
        )}

        {ownerTab === 'profil' && <OwnerProfile user={user} />}
      </OwnerLayout>
    );
  }

  return (
    <div className="dari-page">
      <Header
        user={user}
        activePage={publicPage}
        onResetFilters={handleResetFilters}
        onGoHome={goToHomePage}
        onGoListings={goToListingsPage}
        onOpenLogin={() => setShowLoginModal(true)}
        onLogout={handleLogout}
        onSwitchView={handleSwitchView}
      />

      {selectedProperty ? (
        <PropertyDetailPage
          property={selectedProperty}
          activeImage={activeImage}
          setActiveImage={setActiveImage}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          rentalMode={rentalMode}
          setRentalMode={setRentalMode}
          bookingStart={bookingStart}
          setBookingStart={setBookingStart}
          bookingEnd={bookingEnd}
          setBookingEnd={setBookingEnd}
          nightsCount={nightsCount}
          unitPrice={unitPrice}
          estimatedTotal={estimatedTotal}
          bookingLoading={bookingLoading}
          bookingMsg={bookingMsg}
          bookingErr={bookingErr}
          onReserve={handleCreateBooking}
          onBack={() => setSelectedProperty(null)}
          onOpenLogin={() => setShowLoginModal(true)}
        />
      ) : publicPage === 'listings' ? (
        <ListingsPage
          properties={properties}
          loading={loading}
          cityFilter={cityFilter}
          setCityFilter={setCityFilter}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSelectProperty={openPropertyDetail}
          onGoHome={goToHomePage}
        />
      ) : (
        <HomePage
          properties={properties}
          loading={loading}
          cityFilter={cityFilter}
          setCityFilter={setCityFilter}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          checkIn={checkIn}
          setCheckIn={setCheckIn}
          checkOut={checkOut}
          setCheckOut={setCheckOut}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onSearch={handleSearch}
          onResetFilters={handleResetFilters}
          onSelectProperty={openPropertyDetail}
          onSeeAllListings={goToListingsPage}
        />
      )}

      <footer id="contact" className="dari-footer"></footer>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          setShowLoginModal(false);
          setAuthError('');
        }}
        onSubmit={handleLogin}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authError={authError}
      />
    </div>
  );
}