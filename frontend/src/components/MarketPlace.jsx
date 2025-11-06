import { useState, useEffect } from 'react';
import api from '../utils/api';
import SwapModal from './SwapModal';

function Marketplace() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      const response = await api.get('/swappable-slots');
      setSlots(response.data);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  const handleRequestSwap = (slot) => {
    setSelectedSlot(slot);
    setShowModal(true);
  };

  const handleSwapSuccess = () => {
    setShowModal(false);
    fetchSlots();
  };

  return (
    <div>
      <h2>Marketplace - Available Slots</h2>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        Browse swappable slots from other users
      </p>

      <div className="events-list">
        {slots.length === 0 ? (
          <div className="empty-state">
            <p>No swappable slots available at the moment</p>
          </div>
        ) : (
          slots.map((slot) => (
            <div key={slot._id} className="event-card">
              <div className="event-header">
                <h3 className="event-title">{slot.title}</h3>
                <span className="event-status status-SWAPPABLE">SWAPPABLE</span>
              </div>
              <div className="event-time">
                {new Date(slot.startTime).toLocaleString()} - {new Date(slot.endTime).toLocaleString()}
              </div>
              <div style={{ marginTop: '0.5rem', color: '#6b7280' }}>
                Owner: {slot.userId.name}
              </div>
              <div className="event-actions" style={{ marginTop: '1rem' }}>
                <button
                  className="btn-small btn-primary"
                  onClick={() => handleRequestSwap(slot)}
                >
                  Request Swap
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <SwapModal
          targetSlot={selectedSlot}
          onClose={() => setShowModal(false)}
          onSuccess={handleSwapSuccess}
        />
      )}
    </div>
  );
}

export default Marketplace;
