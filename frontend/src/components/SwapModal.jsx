import { useState, useEffect } from 'react';
import api from '../utils/api';

function SwapModal({ targetSlot, onClose, onSuccess }) {
  const [mySlots, setMySlots] = useState([]);
  const [selectedMySlot, setSelectedMySlot] = useState('');

  useEffect(() => {
    fetchMySwappableSlots();
  }, []);

  const fetchMySwappableSlots = async () => {
    try {
      const response = await api.get('/events');
      const swappable = response.data.filter(event => event.status === 'SWAPPABLE');
      setMySlots(swappable);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  const handleSubmit = async () => {
    if (!selectedMySlot) {
      alert('Please select one of your slots');
      return;
    }

    try {
      await api.post('/swap-request', {
        mySlotId: selectedMySlot,
        theirSlotId: targetSlot._id
      });
      alert('Swap request sent successfully!');
      onSuccess();
    } catch (error) {
      alert(error.response?.data?.error || 'Error sending swap request');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Request Swap</h3>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <h4>Their Slot:</h4>
          <div className="event-card" style={{ marginTop: '0.5rem' }}>
            <div className="event-title">{targetSlot.title}</div>
            <div className="event-time">
              {new Date(targetSlot.startTime).toLocaleString()} - {new Date(targetSlot.endTime).toLocaleString()}
            </div>
          </div>
        </div>

        <div>
          <h4>Select Your Slot to Offer:</h4>
          {mySlots.length === 0 ? (
            <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
              You don't have any swappable slots. Mark a slot as swappable first.
            </p>
          ) : (
            <select
              className="form-group input"
              style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
              value={selectedMySlot}
              onChange={(e) => setSelectedMySlot(e.target.value)}
            >
              <option value="">-- Select a slot --</option>
              {mySlots.map((slot) => (
                <option key={slot._id} value={slot._id}>
                  {slot.title} - {new Date(slot.startTime).toLocaleString()}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="modal-buttons">
          <button className="btn-small btn-primary" onClick={handleSubmit}>
            Send Request
          </button>
          <button className="btn-small btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default SwapModal;
