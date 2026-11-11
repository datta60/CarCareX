import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';
import StatCard from '../components/StatCard';
import StatusTracker from '../components/StatusTracker';
import Modal from '../components/Modal';
import AutomotiveHero from '../components/AutomotiveHero';
import { DEFAULT_VEHICLE_CATEGORIES, DEFAULT_VEHICLE_CATALOGUE, DEFAULT_SERVICE_CATALOGUE } from '../data/catalogueFallback';

export const OwnerDashboard = ({ onNavigate, showToast, preselectedBooking, onClearPreselectedBooking }) => {
  const { user, updateUser, unreadCount } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [trackedAppointmentId, setTrackedAppointmentId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const pollingRef = useRef(null);

  // Catalogues (initialized with robust Bangladesh defaults, refreshed from backend API)
  const [brandCatalog, setBrandCatalog] = useState(DEFAULT_VEHICLE_CATALOGUE);
  const [serviceCatalog, setServiceCatalog] = useState(DEFAULT_SERVICE_CATALOGUE);
  const [vehicleCategories, setVehicleCategories] = useState(DEFAULT_VEHICLE_CATEGORIES);

  // Add Vehicle Form State (with Brand & Dependent Model selection)
  const [make, setMake] = useState('');
  const [customMake, setCustomMake] = useState('');
  const [model, setModel] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState('Sedan / Hatchback');
  const [year, setYear] = useState(new Date().getFullYear());
  const [licensePlate, setLicensePlate] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Automatic');
  const [color, setColor] = useState('');
  const [engineCC, setEngineCC] = useState('');

  // Book Appointment State (Structured Category, Service, and Symptom Selection)
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [bookingVehicleCategory, setBookingVehicleCategory] = useState('Sedan / Hatchback');
  const [selectedCategoryId, setSelectedCategoryId] = useState('car_wash');
  const [selectedServiceId, setSelectedServiceId] = useState('wash_express');
  const [selectedProblem, setSelectedProblem] = useState('');
  const [customProblem, setCustomProblem] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [preferredDate, setPreferredDate] = useState('');

  // Temporary holder for the "Save & Request Service" two-step flow
  const [pendingVehicleForService, setPendingVehicleForService] = useState(null);

  // Profile Edit State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  // Fetch backend dynamic catalogues
  useEffect(() => {
    API.get('/catalogue/vehicles')
      .then((res) => {
        if (res?.brands?.length) setBrandCatalog(res.brands);
        if (res?.categories?.length) setVehicleCategories(res.categories);
      })
      .catch(() => {});

    API.get('/catalogue/services')
      .then((res) => {
        if (Array.isArray(res) && res.length) setServiceCatalog(res);
      })
      .catch(() => {});
  }, []);

  // Compute available models for the currently selected make
  const currentBrandObj = brandCatalog.find((b) => b.brand === make);
  const selectedBrandModels = currentBrandObj?.models || [];

  // Active selected vehicle strictly derived from selectedVehicleId
  const activeBookingVehicle = vehicles.find((v) => String(v._id) === String(selectedVehicleId)) ||
    (pendingVehicleForService && String(pendingVehicleForService._id) === String(selectedVehicleId) ? pendingVehicleForService : null);

  // Compute active service category and service object for real-time pricing
  const currentCategory = serviceCatalog.find((c) => c.id === selectedCategoryId) || serviceCatalog[0];
  const currentService = currentCategory?.services?.find((s) => s.id === selectedServiceId) || currentCategory?.services?.[0];
  const currentPriceTier = currentService?.pricingByVehicle?.[bookingVehicleCategory] || currentService?.pricingByVehicle?.['Sedan / Hatchback'];

  // Handle preselected booking passed via props or sessionStorage from the "Services & Price List" page
  useEffect(() => {
    const handlePreselect = (data) => {
      if (!data || !data.serviceId) return;
      if (vehicles.length === 0) {
        showToast?.('Please register your vehicle to book this service', 'info');
        resetVehicleForm();
        setModalType('add-vehicle');
      } else {
        const targetV = vehicles[0];
        setSelectedVehicleId(String(targetV._id));
        setBookingVehicleCategory(data.vehicleTier || data.tier || targetV.category || 'Sedan / Hatchback');
        if (data.categoryId) setSelectedCategoryId(data.categoryId);
        setSelectedServiceId(data.serviceId);
        const cat = serviceCatalog.find((c) => c.id === data.categoryId);
        const svc = cat?.services?.find((s) => s.id === data.serviceId);
        if (svc?.commonProblems?.length) {
          setSelectedProblem(svc.commonProblems[0]);
        }
        setPendingVehicleForService(null);
        setModalType('book-appointment');
      }
    };

    if (preselectedBooking && !loading) {
      handlePreselect(preselectedBooking);
      if (onClearPreselectedBooking) onClearPreselectedBooking();
    } else if (!loading) {
      const stored = sessionStorage.getItem('carcarex_preselected_service');
      if (stored) {
        sessionStorage.removeItem('carcarex_preselected_service');
        try {
          handlePreselect(JSON.parse(stored));
        } catch (_) {}
      }
    }
  }, [preselectedBooking, loading, vehicles]);

  // Keep selectedVehicleId and vehicle category in sync when modal opens
  useEffect(() => {
    if (modalType === 'book-appointment' && vehicles.length > 0) {
      const isCurrentValid = vehicles.some((v) => String(v._id) === String(selectedVehicleId));
      if (!isCurrentValid) {
        const targetV = (pendingVehicleForService && vehicles.some((v) => String(v._id) === String(pendingVehicleForService._id)))
          ? pendingVehicleForService
          : vehicles[0];
        setSelectedVehicleId(String(targetV._id));
        setBookingVehicleCategory(targetV.category || 'Sedan / Hatchback');
      }
    }
  }, [modalType, vehicles, selectedVehicleId, pendingVehicleForService]);

  // Handle Brand selection: immediately resets Model
  const handleBrandSelect = (brandName) => {
    setMake(brandName);
    if (brandName !== 'Other Brand') {
      setCustomMake('');
    }
    // Clear/reset model
    setModel('');
    setCustomModel('');
  };

  // Handle Model selection: auto-detect category
  const handleModelSelect = (modelName) => {
    setModel(modelName);
    if (!modelName.includes('Other')) {
      setCustomModel('');
    }
    const modelObj = selectedBrandModels.find((m) => m.name === modelName);
    if (modelObj?.category) {
      setVehicleCategory(modelObj.category);
    }
  };

  // Handle Category change in booking
  const handleCategoryChange = (catId) => {
    setSelectedCategoryId(catId);
    const cat = serviceCatalog.find((c) => c.id === catId);
    if (cat?.services?.length) {
      const firstSvc = cat.services[0];
      setSelectedServiceId(firstSvc.id);
      setSelectedProblem(firstSvc.commonProblems?.[0] || '');
      setCustomProblem('');
    }
  };

  // Handle Service change in booking
  const handleServiceChange = (svcId) => {
    setSelectedServiceId(svcId);
    const s = currentCategory?.services?.find((item) => item.id === svcId);
    if (s?.commonProblems?.length) {
      setSelectedProblem(s.commonProblems[0]);
      setCustomProblem('');
    }
  };

  // Handle Vehicle selection in booking: updates both id and category, and clears previous save banner
  const handleVehicleSelection = (vId) => {
    setSelectedVehicleId(vId);
    setPendingVehicleForService(null);
    const v = vehicles.find((item) => String(item._id) === String(vId));
    if (v) {
      setBookingVehicleCategory(v.category || 'Sedan / Hatchback');
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Poll for appointment and alert updates every 5 seconds
    pollingRef.current = setInterval(() => {
      fetchLiveUpdates();
    }, 5000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const fetchLiveUpdates = async () => {
    try {
      const [aRes, alRes] = await Promise.allSettled([
        API.get('/appointments'),
        API.get('/alerts'),
      ]);
      if (aRes.status === 'fulfilled' && Array.isArray(aRes.value)) {
        setAppointments(aRes.value);
      }
      if (alRes.status === 'fulfilled' && Array.isArray(alRes.value)) {
        setAlerts(alRes.value);
      }
    } catch (_) {}
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    setFetchError(false);
    try {
      const [vRes, aRes, alRes] = await Promise.allSettled([
        API.get('/vehicles'),
        API.get('/appointments'),
        API.get('/alerts'),
      ]);

      if (vRes.status === 'fulfilled' && Array.isArray(vRes.value)) {
        setVehicles(vRes.value);
      } else {
        setFetchError(true);
      }

      if (aRes.status === 'fulfilled' && Array.isArray(aRes.value)) {
        setAppointments(aRes.value);
      }

      if (alRes.status === 'fulfilled' && Array.isArray(alRes.value)) {
        setAlerts(alRes.value);
      }
    } catch {
      setFetchError(true);
      showToast?.('Could not load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetVehicleForm = () => {
    setMake('');
    setCustomMake('');
    setModel('');
    setCustomModel('');
    setVehicleCategory('Sedan / Hatchback');
    setYear(new Date().getFullYear());
    setLicensePlate('');
    setMileage('');
    setFuelType('Petrol');
    setTransmission('Automatic');
    setColor('');
    setEngineCC('');
  };

  // PRIMARY: Save vehicle AND immediately open service request modal
  const handleSaveAndRequestService = async (e) => {
    e.preventDefault();
    const effectiveMake = make === 'Other Brand' ? (customMake.trim() || 'Other') : make;
    const effectiveModel = (model.includes('Other') || make === 'Other Brand') ? (customModel.trim() || 'Other') : model;

    if (!effectiveMake || !effectiveModel || !year || !licensePlate) {
      showToast?.('Make, model, year, and license plate are required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const savedVehicle = await API.post('/vehicles', {
        make: effectiveMake,
        model: effectiveModel,
        category: vehicleCategory,
        year: parseInt(year),
        licensePlate,
        mileage: parseInt(mileage) || 0,
        fuelType,
        transmission,
        color,
        engineCC: parseInt(engineCC) || null,
      });

      // Crucial: Update vehicles list immediately with savedVehicle at the start
      setVehicles(prev => [savedVehicle, ...prev.filter(v => String(v._id) !== String(savedVehicle._id))]);
      showToast?.(`${effectiveMake} ${effectiveModel} registered to garage!`, 'success');
      resetVehicleForm();

      // Transition immediately into Service Request flow pre-filled with this vehicle
      setSelectedVehicleId(String(savedVehicle._id));
      setBookingVehicleCategory(savedVehicle.category || 'Sedan / Hatchback');
      setPendingVehicleForService(savedVehicle);
      setSelectedCategoryId('car_wash');
      setSelectedServiceId('wash_express');
      setSelectedProblem('Heavy road dirt, grime, and mud build-up');
      setCustomProblem('');
      setAdditionalNotes('');
      setPreferredDate('');
      setModalType('book-appointment');
    } catch (err) {
      showToast?.(err.message || 'Failed to save vehicle', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // SECONDARY: Save vehicle only, without booking
  const handleSaveVehicleOnly = async () => {
    const effectiveMake = make === 'Other Brand' ? (customMake.trim() || 'Other') : make;
    const effectiveModel = (model.includes('Other') || make === 'Other Brand') ? (customModel.trim() || 'Other') : model;

    if (!effectiveMake || !effectiveModel || !year || !licensePlate) {
      showToast?.('Make, model, year and license plate are required', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const savedVehicle = await API.post('/vehicles', {
        make: effectiveMake,
        model: effectiveModel,
        category: vehicleCategory,
        year: parseInt(year),
        licensePlate,
        mileage: parseInt(mileage) || 0,
        fuelType,
        transmission,
        color,
        engineCC: parseInt(engineCC) || null,
      });

      setVehicles(prev => [savedVehicle, ...prev]);
      showToast?.(`${effectiveMake} ${effectiveModel} saved to your garage!`, 'success');
      resetVehicleForm();
      setModalType(null);
    } catch (err) {
      showToast?.(err.message || 'Failed to save vehicle', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Service Booking Submit with Structured Data & Server-Validated Pricing
  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedVehicleId) {
      showToast?.('Please select a vehicle', 'warning');
      return;
    }

    const finalProblem = (selectedProblem === 'Other')
      ? (customProblem.trim() || 'Custom issue described by owner')
      : (selectedProblem || 'Inspection requested');

    setSubmitting(true);
    try {
      const newAppt = await API.post('/appointments', {
        vehicleId: selectedVehicleId,
        serviceCategoryId: selectedCategoryId,
        serviceId: selectedServiceId,
        reportedProblem: finalProblem,
        additionalNotes: additionalNotes.trim(),
        vehicleCategory: bookingVehicleCategory,
        scheduledDate: preferredDate || null,
      });

      setAppointments(prev => [newAppt, ...prev]);
      showToast?.('Service request submitted to CarCareX Central Workshop!', 'success');
      setModalType(null);
      setCustomProblem('');
      setAdditionalNotes('');
      setPreferredDate('');
      setPendingVehicleForService(null);
    } catch (err) {
      showToast?.(err.message || 'Failed to submit service request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateUser({ ...user, name: profileName, phone: profilePhone });
    showToast?.('Profile updated!', 'success');
    setModalType(null);
  };

  const handleMarkAlertRead = async (alertId) => {
    try {
      const updated = await API.put(`/alerts/${alertId}/read`);
      setAlerts(prev => prev.map(a => a._id === alertId ? updated : a));
      showToast?.('Alert marked as read (remains open until resolved by technician)', 'info');
    } catch (err) {
      showToast?.(err.message || 'Failed to mark alert as read', 'error');
    }
  };

  const openBookServiceForVehicle = (vehicle) => {
    setPendingVehicleForService(null);
    setSelectedVehicleId(String(vehicle._id));
    setBookingVehicleCategory(vehicle.category || 'Sedan / Hatchback');
    setSelectedCategoryId('car_wash');
    const washCat = serviceCatalog.find(c => c.id === 'car_wash') || serviceCatalog[0];
    if (washCat?.services?.length) {
      setSelectedServiceId(washCat.services[0].id);
      setSelectedProblem(washCat.services[0].commonProblems?.[0] || '');
    }
    setCustomProblem('');
    setAdditionalNotes('');
    setPreferredDate('');
    setModalType('book-appointment');
  };

  const activeAppts = appointments.filter(
    (a) => !['Completed'].includes(a.status)
  );
  const completedAppts = appointments.filter((a) => a.status === 'Completed');
  const unresolvedAlerts = alerts.filter((a) => a.status === 'open');

  if (loading) {
    return (
      <div className="spinner-container" style={{ paddingTop: '80px' }}>
        <div className="spinner"></div>
        <span>Loading your garage...</span>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      {/* Automotive Cinematic Video Hero */}
      <AutomotiveHero
        videoSrc="/videos/owner-driving.mp4"
        posterSrc="/posters/owner-poster.jpg"
        badgeText="CarCareX Garage Portal"
        badgeIcon="fa-car-side"
        roleTag="Vehicle Owner"
        title={`Welcome back, ${user?.name || 'Owner'}`}
        subtitle="Manage your registered vehicles, track live workshop telemetry, and schedule certified servicing with upfront price transparency."
        animationType="road-drive"
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => setModalType('edit-profile')}>
              <i className="fa-solid fa-user-gear"></i> Edit Profile
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('/services')}>
              <i className="fa-solid fa-tags"></i> Services & Price List
            </button>
            <button className="btn btn-secondary" onClick={() => { resetVehicleForm(); setModalType('add-vehicle'); }}>
              <i className="fa-solid fa-car"></i> Add Vehicle
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setPendingVehicleForService(null);
                if (vehicles.length > 0) {
                  const targetV = vehicles[0];
                  setSelectedVehicleId(String(targetV._id));
                  setBookingVehicleCategory(targetV.category || 'Sedan / Hatchback');
                } else {
                  setSelectedVehicleId('');
                }
                setCustomProblem('');
                setAdditionalNotes('');
                setPreferredDate('');
                setModalType('book-appointment');
              }}
            >
              <i className="fa-solid fa-calendar-check"></i> Book Service
            </button>
          </>
        }
      />

      {/* Live Tracking Steppers for Active Orders & Selected History Orders */}
      {(() => {
        // If owner explicitly clicked to track a specific appointment
        if (trackedAppointmentId) {
          const targeted = appointments.find((a) => String(a._id) === String(trackedAppointmentId));
          if (targeted) {
            return (
              <div style={{ marginBottom: '8px' }}>
                <StatusTracker
                  appointment={targeted}
                  vehicles={vehicles}
                  onClose={() => setTrackedAppointmentId(null)}
                />
              </div>
            );
          }
        }

        // Active appointments live tracking
        if (activeAppts.length > 0) {
          return (
            <div style={{ marginBottom: '8px' }}>
              {activeAppts.map((appt) => (
                <StatusTracker key={appt._id} appointment={appt} vehicles={vehicles} />
              ))}
            </div>
          );
        }

        // If no active orders, but appointments exist (completed history)
        if (appointments.length > 0) {
          const latestAppt = appointments[0];
          return (
            <div
              className="glass-card"
              style={{
                marginBottom: '20px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                borderLeft: '3px solid var(--color-gold)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <i className="fa-solid fa-satellite-dish" style={{ color: 'var(--color-gold)', fontSize: '1.3rem' }}></i>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--color-charcoal)', fontSize: '0.9rem' }}>
                    Live Workshop Status Tracker
                  </div>
                  <div style={{ color: 'var(--color-muted)', fontSize: '0.8rem' }}>
                    No ongoing active repairs. Latest service:{' '}
                    <strong>{latestAppt.serviceName || latestAppt.serviceType || 'General Service'}</strong> ({latestAppt.status})
                  </div>
                </div>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setTrackedAppointmentId(latestAppt._id)}
                style={{ fontSize: '0.78rem' }}
              >
                <i className="fa-solid fa-clock-rotate-left" style={{ marginRight: '5px' }}></i> View Stepper for Latest Service
              </button>
            </div>
          );
        }

        // Zero appointments in system yet
        return (
          <div
            className="glass-card"
            style={{
              marginBottom: '20px',
              padding: '18px 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              borderLeft: '3px solid var(--color-gold)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <i className="fa-solid fa-satellite-dish" style={{ color: 'var(--color-gold)', fontSize: '1.4rem' }}></i>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--color-charcoal)', fontSize: '0.92rem' }}>
                  Live Telemetry & Service Tracking
                </div>
                <div style={{ color: 'var(--color-muted)', fontSize: '0.8rem' }}>
                  Live progress tracking from check-in to inspection and vehicle handover will automatically appear here once you book a service.
                </div>
              </div>
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (vehicles.length > 0) {
                  setSelectedVehicleId(String(vehicles[0]._id));
                  setBookingVehicleCategory(vehicles[0].category || 'Sedan / Hatchback');
                }
                setModalType('book-appointment');
              }}
              style={{ fontSize: '0.8rem' }}
            >
              <i className="fa-solid fa-calendar-check" style={{ marginRight: '5px' }}></i> Book Your First Service
            </button>
          </div>
        );
      })()}

      {/* Stats Grid */}
      <div className="grid-stats">
        <StatCard
          icon="fa-car-side"
          number={vehicles.length}
          label="Registered Vehicles"
          accentColor="var(--color-charcoal)"
        />
        <StatCard
          icon="fa-screwdriver-wrench"
          number={activeAppts.length}
          label="Active Services"
          accentColor="var(--color-warning)"
        />
        <StatCard
          icon="fa-circle-check"
          number={completedAppts.length}
          label="Completed Services"
          accentColor="var(--color-success)"
        />
        <div
          onClick={() => setModalType('urgent-alerts')}
          style={{ cursor: 'pointer' }}
          role="button"
          tabIndex={0}
          title="Click to view urgent alerts"
        >
          <StatCard
            icon="fa-triangle-exclamation"
            number={unresolvedAlerts.length}
            label="Urgent Alerts"
            accentColor="var(--color-danger)"
          />
        </div>
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Main Column */}
        <div className="dashboard-main-col">
          {/* Services & Pricing Quick Access Banner */}
          <div className="glass-card" style={{ marginBottom: '24px', background: 'var(--color-surface)', border: '1px solid var(--color-border-gold)', padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-gold)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <i className="fa-solid fa-tags"></i> Upfront Workshop Pricing
                </div>
                <h3 style={{ margin: '4px 0 0 0', fontSize: '1.05rem', color: 'var(--color-charcoal)' }}>
                  View Complete Services & Price Catalogue
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                  Check verified rates for Car Wash, Detailing, Oil Change, AC, Brakes, and Diagnostics before booking.
                </p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('/services')}>
                <i className="fa-solid fa-eye" style={{ marginRight: '5px' }}></i> View Price List
              </button>
            </div>
          </div>

          {/* Vehicles Garage */}
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <h2 className="section-title">
              <i className="fa-solid fa-car-side"></i> My Garage
            </h2>
            {fetchError ? (
              <div style={{ textAlign: 'center', padding: '24px' }}>
                <p style={{ color: 'var(--color-danger)', marginBottom: '12px' }}>Could not load vehicles.</p>
                <button className="btn btn-secondary btn-sm" onClick={fetchDashboardData}>
                  <i className="fa-solid fa-rotate"></i> Retry
                </button>
              </div>
            ) : vehicles.length === 0 ? (
              <div className="no-vehicles" style={{ textAlign: 'center', padding: '30px' }}>
                <i className="fa-solid fa-car-rear" style={{ fontSize: '2.5rem', color: 'var(--color-subtle)' }}></i>
                <p style={{ marginTop: '10px', color: 'var(--color-muted)' }}>No vehicles registered yet.</p>
                <button
                  className="btn btn-secondary"
                  onClick={() => { resetVehicleForm(); setModalType('add-vehicle'); }}
                  style={{ marginTop: '12px' }}
                >
                  Register Your First Vehicle
                </button>
              </div>
            ) : (
              <div className="vehicle-grid">
                {vehicles.map((v) => (
                  <div key={v._id} className="glass-card vehicle-card">
                    <div className="vehicle-meta">
                      <span>{v.year}</span>
                      <span className="badge badge-confirmed">{v.licensePlate}</span>
                    </div>
                    <div className="vehicle-name">
                      {v.make} {v.model}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '12px' }}>
                      {v.fuelType} · {v.transmission} {v.color ? `· ${v.color}` : ''}
                      {v.mileage ? ` · ${v.mileage.toLocaleString()} km` : ''}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="btn btn-primary btn-sm btn-block"
                        onClick={() => openBookServiceForVehicle(v)}
                      >
                        <i className="fa-solid fa-screwdriver-wrench"></i> Request Service
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Booking Records */}
          <div className="glass-card">
            <h2 className="section-title">
              <i className="fa-solid fa-clipboard-list"></i> Booking Records & Service History
            </h2>
            {appointments.length === 0 ? (
              <p style={{ color: 'var(--color-muted)', fontSize: '0.88rem' }}>
                No service requests submitted yet. Use "Book Service" or "Request Service" on any vehicle above.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Service Category</th>
                      <th>Problem / Symptoms</th>
                      <th>Est. Price</th>
                      <th>Scheduled</th>
                      <th>Status</th>
                      <th>Track</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((a) => {
                      const vObj = (a.vehicle && typeof a.vehicle === 'object')
                        ? a.vehicle
                        : (vehicles.find((v) => String(v._id) === String(a.vehicle)) || null);

                      return (
                        <tr key={a._id}>
                          <td>
                            <strong>
                              {vObj ? `${vObj.year ? vObj.year + ' ' : ''}${vObj.make} ${vObj.model}` : (a.vehicleCategory || 'Service Vehicle')}
                            </strong>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                              {vObj?.licensePlate || 'N/A'}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{a.serviceName || a.serviceType}</div>
                            {a.serviceCategory && a.serviceCategory !== (a.serviceName || a.serviceType) && (
                              <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)' }}>{a.serviceCategory}</div>
                            )}
                          </td>
                          <td style={{ maxWidth: '240px', fontSize: '0.85rem' }}>
                            {a.problemDescription || a.reportedProblem || 'General inspection'}
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--color-charcoal)', fontSize: '0.85rem' }}>
                              {a.estimatedPriceDisplay || (a.estimatedCost ? `৳${a.estimatedCost.toLocaleString()}` : 'Inspection Required')}
                            </div>
                            {a.partsIncluded ? (
                              <span style={{ fontSize: '0.7rem', color: 'var(--color-success)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <i className="fa-solid fa-circle-check"></i> Parts incl.
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.7rem', color: 'var(--color-muted)' }}>
                                Labor only
                              </span>
                            )}
                          </td>
                          <td style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                            {a.scheduledDate ? new Date(a.scheduledDate).toLocaleDateString() : 'Immediate Queue'}
                          </td>
                          <td>
                            <span className={`badge badge-${(a.status || 'Requested').toLowerCase().replace(/\s+/g, '-')}`}>
                              {a.status}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '4px 9px', fontSize: '0.74rem', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              onClick={() => {
                                setTrackedAppointmentId(a._id);
                                window.scrollTo({ top: 380, behavior: 'smooth' });
                              }}
                              title="Open live tracking stepper"
                            >
                              <i className="fa-solid fa-satellite-dish" style={{ color: 'var(--color-gold)' }}></i>
                              Track
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="dashboard-side-col">
          {/* Service Support */}
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h2 className="section-title" style={{ margin: 0 }}>
                <i className="fa-solid fa-comments"></i> Service Support
              </h2>
              {unreadCount > 0 && (
                <span className="nav-unread-badge" style={{ margin: 0 }}>
                  {unreadCount}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginBottom: '16px' }}>
              Need help or have questions? Chat directly with CarCareX Central Workshop.
            </p>
            <button className="btn btn-secondary btn-block" onClick={() => onNavigate('/messages')}>
              <i className="fa-solid fa-message"></i> Open Portal Chat
              {unreadCount > 0 && ` (${unreadCount} unread)`}
            </button>
          </div>

          {/* Technician Notes (if any appointment has notes) */}
          {appointments.some(a => a.technicianNotes) && (
            <div className="glass-card">
              <h2 className="section-title">
                <i className="fa-solid fa-clipboard-user" style={{ color: 'var(--color-gold)' }}></i> Workshop Technician Notes
              </h2>
              {appointments.filter(a => a.technicianNotes).map(a => {
                const v = (a.vehicle && typeof a.vehicle === 'object')
                  ? a.vehicle
                  : (vehicles.find(v => String(v._id) === String(a.vehicle)) || {});
                return (
                  <div key={a._id} className="tracker-tech-note-box" style={{ margin: '8px 0' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#F2B84B', marginBottom: '4px' }}>
                      {v.year ? `${v.year} ` : ''}{v.make || ''} {v.model || 'Vehicle'} <span style={{ opacity: 0.8, fontSize: '0.75rem', color: '#E2E8F0' }}>({v.licensePlate || 'Service Vehicle'})</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#F5F7FA', lineHeight: 1.45 }}>
                      {a.technicianNotes}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* --- Modals --- */}
      {/* Add Vehicle Modal with Predefined Bangladesh Brands & Dependent Models */}
      <Modal
        isOpen={modalType === 'add-vehicle'}
        onClose={() => setModalType(null)}
        title="Register Vehicle to Garage"
      >
        <form onSubmit={handleSaveAndRequestService}>
          {/* Brand & Model Dependent Dropdowns */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Car Brand / Make <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <select
                className="form-control"
                value={make}
                onChange={(e) => handleBrandSelect(e.target.value)}
                required
              >
                <option value="">-- Choose Brand --</option>
                {brandCatalog.map((b) => (
                  <option key={b.brand} value={b.brand}>
                    {b.brand}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Car Model <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <select
                className="form-control"
                value={model}
                onChange={(e) => handleModelSelect(e.target.value)}
                disabled={!make}
                required
              >
                <option value="">{make ? '-- Choose Model --' : '-- Select Brand First --'}</option>
                {selectedBrandModels.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Brand input if 'Other Brand' selected */}
          {make === 'Other Brand' && (
            <div className="form-group">
              <label>Specify Brand Name <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Peugeot, BYD, Chery, etc."
                value={customMake}
                onChange={(e) => setCustomMake(e.target.value)}
                required
              />
            </div>
          )}

          {/* Custom Model input if 'Other Model' selected */}
          {(model.includes('Other') || make === 'Other Brand') && (
            <div className="form-group">
              <label>Specify Model Name <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Corolla Altis, Axio Hybrid, etc."
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                required
              />
            </div>
          )}

          {/* Vehicle Category & Year */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Vehicle Category (Size Tier)</label>
              <select
                className="form-control"
                value={vehicleCategory}
                onChange={(e) => setVehicleCategory(e.target.value)}
                required
              >
                {vehicleCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Year of Manufacture <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="number" className="form-control" min="1990" max="2027" value={year} onChange={(e) => setYear(e.target.value)} required />
            </div>
          </div>

          {/* License Plate & Mileage */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>License Plate <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="text" className="form-control" placeholder="DHK-METRO-GA-1234" value={licensePlate} onChange={(e) => setLicensePlate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Mileage (km)</label>
              <input type="number" className="form-control" placeholder="45000" value={mileage} onChange={(e) => setMileage(e.target.value)} />
            </div>
          </div>

          {/* Fuel Type & Transmission */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Fuel Type</label>
              <select className="form-control" value={fuelType} onChange={(e) => setFuelType(e.target.value)}>
                <option value="Petrol">Petrol / Octane</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric (EV)</option>
                <option value="CNG">CNG / LPG</option>
              </select>
            </div>
            <div className="form-group">
              <label>Transmission</label>
              <select className="form-control" value={transmission} onChange={(e) => setTransmission(e.target.value)}>
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
                <option value="CVT">CVT</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Vehicle Color</label>
            <input type="text" className="form-control" placeholder="Pearl White, Black, Silver..." value={color} onChange={(e) => setColor(e.target.value)} />
          </div>

          {/* Dual Action Buttons */}
          <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              <i className="fa-solid fa-calendar-plus"></i> {submitting ? 'Saving...' : 'Save & Request Service'}
            </button>
            <button type="button" className="btn btn-secondary btn-block" onClick={handleSaveVehicleOnly} disabled={submitting}>
              <i className="fa-solid fa-floppy-disk"></i> Save Vehicle Only
            </button>
          </div>
        </form>
      </Modal>

      {/* Book Service Modal with Research-Based Pricing & Inclusions */}
      <Modal
        isOpen={modalType === 'book-appointment'}
        onClose={() => { setModalType(null); setPendingVehicleForService(null); }}
        title="Book Service with CarCareX Central Workshop"
      >
        {pendingVehicleForService && activeBookingVehicle && String(pendingVehicleForService._id) === String(activeBookingVehicle._id) && (
          <div style={{ padding: '10px 14px', background: 'rgba(217, 164, 65, 0.18)', border: '1px solid var(--color-gold)', borderRadius: 'var(--radius-sm)', marginBottom: '14px', fontSize: '0.85rem', color: '#F5F7FA' }}>
            <i className="fa-solid fa-circle-check" style={{ color: 'var(--color-gold)', marginRight: '6px' }}></i>
            Vehicle saved: <strong style={{ color: '#F2B84B' }}>{activeBookingVehicle.make} {activeBookingVehicle.model}</strong> ({activeBookingVehicle.licensePlate}) — select your required service and problem below.
          </div>
        )}
        <form onSubmit={handleBookAppointment}>
          {/* Step 1: Vehicle Selection */}
          <div className="form-group">
            <label>Select Registered Vehicle <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            {vehicles.length === 0 ? (
              <div style={{ padding: '12px 14px', background: 'rgba(242, 184, 75, 0.15)', border: '1px solid var(--color-warning)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: '#F5F7FA', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span>No vehicles registered yet in your garage.</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => { resetVehicleForm(); setModalType('add-vehicle'); }}
                >
                  <i className="fa-solid fa-plus"></i> Register a Vehicle
                </button>
              </div>
            ) : (
              <select
                className="form-control"
                value={selectedVehicleId}
                onChange={(e) => handleVehicleSelection(e.target.value)}
                required
              >
                <option value="">-- Choose a vehicle --</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={String(v._id)}>
                    {v.year} {v.make} {v.model} ({v.licensePlate}) [{v.category || 'Sedan / Hatchback'}]
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Active Vehicle Confirmation Summary */}
          {activeBookingVehicle && (
            <div style={{
              padding: '8px 12px',
              background: 'var(--color-bg)',
              borderRadius: 'var(--radius-xs)',
              marginBottom: '14px',
              fontSize: '0.8rem',
              color: 'var(--color-graphite)',
              borderLeft: '3px solid var(--color-charcoal)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                Vehicle: <strong>{activeBookingVehicle.year} {activeBookingVehicle.make} {activeBookingVehicle.model}</strong> ({activeBookingVehicle.licensePlate})
              </div>
              <span className="badge badge-confirmed" style={{ fontSize: '0.7rem' }}>
                {bookingVehicleCategory}
              </span>
            </div>
          )}

          {/* Pricing Tier & Preferred Date */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontSize: '0.8rem' }}>Vehicle Pricing Tier</label>
              <select
                className="form-control"
                value={bookingVehicleCategory}
                onChange={(e) => setBookingVehicleCategory(e.target.value)}
                style={{ fontSize: '0.85rem' }}
              >
                {vehicleCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label style={{ fontSize: '0.8rem' }}>Preferred Date (Optional)</label>
              <input
                type="date"
                className="form-control"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                style={{ fontSize: '0.85rem' }}
              />
            </div>
          </div>

          {/* Step 2: Service Category Selection (Features Car Wash, Detailing, Oil, etc.) */}
          <div className="form-group">
            <label>Service Category <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <select
              className="form-control"
              value={selectedCategoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              required
            >
              {serviceCatalog.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Step 3: Specific Service Selection */}
          <div className="form-group">
            <label>Specific Service <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <select
              className="form-control"
              value={selectedServiceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              required
            >
              {currentCategory?.services?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Step 4: Predefined Problem / Symptoms Selection */}
          <div className="form-group">
            <label>Observed Problem / Symptom <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <select
              className="form-control"
              value={selectedProblem}
              onChange={(e) => setSelectedProblem(e.target.value)}
              required
            >
              {currentService?.commonProblems?.map((prob, idx) => (
                <option key={idx} value={prob}>{prob}</option>
              ))}
              <option value="Other">Other / Specific Custom Symptom...</option>
            </select>
          </div>

          {/* Custom problem input if 'Other' selected */}
          {selectedProblem === 'Other' && (
            <div className="form-group">
              <label>Specify Your Vehicle Problem <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Grinding noise when accelerating, unusual vibration, etc."
                value={customProblem}
                onChange={(e) => setCustomProblem(e.target.value)}
                required
              />
            </div>
          )}

          {/* Additional Notes */}
          <div className="form-group">
            <label style={{ fontSize: '0.82rem' }}>Additional Notes for Technician (Optional)</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="e.g. Please check tire pressure and top up windshield washer fluid."
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
            />
          </div>

          {/* Step 5: Real-Time Pre-Booking Estimated Price Display Card */}
          {currentService && (
            <div style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border-gold)',
              borderRadius: 'var(--radius-sm)',
              padding: '16px',
              marginTop: '16px',
              marginBottom: '16px',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: '10px', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-gold)', fontWeight: 600 }}>
                    <i className={`fa-solid ${currentCategory?.icon || 'fa-screwdriver-wrench'}`} style={{ marginRight: '5px' }}></i>
                    Estimated Service Cost
                  </div>
                  <div style={{ fontFamily: 'var(--font-headings)', fontSize: '1.45rem', fontWeight: 800, color: '#F2B84B' }}>
                    {currentPriceTier?.display || 'Price upon inspection'}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className={`badge badge-${currentService.pricingType === 'fixed' ? 'completed' : currentService.pricingType === 'starting' ? 'confirmed' : 'requested'}`} style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>
                    {currentService.pricingType === 'fixed' ? 'Fixed Price' : currentService.pricingType === 'starting' ? 'Starting From' : currentService.pricingType === 'range' ? 'Estimated Range' : 'Inspection Required'}
                  </span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '4px' }}>
                    Vehicle: <strong>{activeBookingVehicle ? `${activeBookingVehicle.make} ${activeBookingVehicle.model}` : 'Selected Car'}</strong> ({bookingVehicleCategory})
                  </div>
                </div>
              </div>

              {/* Inclusions & Consumables status */}
              <div style={{ fontSize: '0.82rem', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', fontWeight: 500, color: currentService.partsIncluded ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  <i className={`fa-solid ${currentService.partsIncluded ? 'fa-circle-check' : 'fa-circle-info'}`}></i>
                  <span>{currentService.partsIncluded ? 'Parts & Consumables Included' : 'Labor Only (Parts Billed Separately)'}</span>
                </div>
                {currentService.partsNote && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', paddingLeft: '18px', marginBottom: '8px' }}>
                    {currentService.partsNote}
                  </div>
                )}

                {currentService.inclusions?.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-graphite)', marginBottom: '4px' }}>
                      Key Inclusions:
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.75rem', color: 'var(--color-muted)', lineHeight: '1.4' }}>
                      {currentService.inclusions.slice(0, 4).map((inc, i) => (
                        <li key={i}>{inc}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Indicative Market Disclaimer & BD Garage Source Citation */}
              <div style={{
                background: 'rgba(217, 164, 65, 0.15)',
                padding: '10px 12px',
                borderRadius: 'var(--radius-xs)',
                fontSize: '0.74rem',
                color: '#F5F7FA',
                lineHeight: '1.45',
                borderLeft: '3px solid var(--color-gold)'
              }}>
                <i className="fa-solid fa-shield-halved" style={{ color: 'var(--color-gold)', marginRight: '4px' }}></i>
                <strong>Indicative Market Estimate:</strong> Based on verified Bangladesh workshop rates ({currentService.source?.name || 'Dhaka Garages'}). Final quotation confirmed after technician vehicle inspection.
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '12px' }} disabled={submitting || !selectedVehicleId || vehicles.length === 0}>
            <i className="fa-solid fa-paper-plane"></i> {submitting ? 'Submitting...' : `Submit Service Request (${currentPriceTier?.display || 'Inspection'})`}
          </button>
        </form>
      </Modal>

      {/* Urgent Alerts Modal */}
      <Modal
        isOpen={modalType === 'urgent-alerts'}
        onClose={() => setModalType(null)}
        title="Urgent Vehicle Alerts"
      >
        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px' }}>
              <i className="fa-solid fa-shield-halved" style={{ fontSize: '2.5rem', color: 'var(--color-success)', marginBottom: '12px', display: 'block' }}></i>
              <strong style={{ fontSize: '1rem', color: 'var(--color-charcoal)' }}>No Urgent Alerts</strong>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: '6px' }}>
                All registered vehicles in your garage are operating normally. Any critical technician warnings will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {alerts.map((al) => {
                const isOpenAlert = al.status === 'open';
                return (
                  <div
                    key={al._id}
                    style={{
                      background: 'var(--color-card)',
                      border: isOpenAlert ? '1px solid #c0392b' : '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px',
                      boxShadow: 'var(--shadow-xs)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', color: isOpenAlert ? '#c0392b' : 'var(--color-charcoal)' }}>
                          <i className={`fa-solid ${isOpenAlert ? 'fa-triangle-exclamation' : 'fa-circle-check'}`} style={{ marginRight: '6px' }}></i>
                          {al.title}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '2px' }}>
                          Vehicle: <strong>{al.vehicle?.make} {al.vehicle?.model} ({al.vehicle?.licensePlate})</strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span className={`badge ${isOpenAlert ? 'badge-danger' : 'badge-completed'}`}>
                          {isOpenAlert ? 'Open' : 'Resolved'}
                        </span>
                        <span style={{ fontSize: '0.68rem', padding: '2px 6px', borderRadius: '4px', background: al.readByOwner ? 'var(--color-bg)' : 'rgba(192, 57, 43, 0.12)', color: al.readByOwner ? 'var(--color-muted)' : '#c0392b', fontWeight: 600 }}>
                          {al.readByOwner ? 'Read' : 'New'}
                        </span>
                      </div>
                    </div>

                    <div style={{ margin: '10px 0', fontSize: '0.86rem', color: 'var(--color-text)', lineHeight: 1.45 }}>
                      <strong>Issue:</strong> {al.message}
                    </div>

                    <div className="tracker-tech-note-box" style={{ margin: '10px 0' }}>
                      <strong style={{ color: 'var(--color-amber)', display: 'block', marginBottom: '3px' }}>
                        <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '6px' }}></i> Recommended Next Action:
                      </strong>
                      <div style={{ color: '#F5F7FA', lineHeight: 1.45 }}>{al.recommendedAction}</div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '0.72rem', color: 'var(--color-muted)', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        Issued by: <strong>{al.technicianName || 'CarCareX Technician'}</strong> · {new Date(al.createdAt).toLocaleString()}
                      </div>
                      {isOpenAlert && !al.readByOwner && (
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                          onClick={() => handleMarkAlertRead(al._id)}
                        >
                          <i className="fa-solid fa-envelope-open"></i> Mark as Read
                        </button>
                      )}
                    </div>

                    {al.status === 'resolved' && (
                      <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed var(--color-border)', fontSize: '0.76rem', color: 'var(--color-success)' }}>
                        <i className="fa-solid fa-circle-check"></i> <strong>Resolved:</strong> {al.resolutionNote || 'Technician completed the required action.'} ({new Date(al.resolvedAt).toLocaleDateString()})
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--color-border)', fontSize: '0.75rem', color: 'var(--color-muted)', textAlign: 'right' }}>
          Marking an alert read confirms you have viewed it. It remains open until resolved by the service technician.
        </div>
      </Modal>

      {/* Profile Edit Modal */}
      <Modal isOpen={modalType === 'edit-profile'} onClose={() => setModalType(null)} title="Edit Profile">
        <form onSubmit={handleProfileSave}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" className="form-control" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" className="form-control" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '16px' }}>
            <i className="fa-solid fa-floppy-disk"></i> Update Profile
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default OwnerDashboard;
