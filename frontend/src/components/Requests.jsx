import { useState, useEffect } from 'react';
import api from '../utils/api';

function Requests() {
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const [incoming, outgoing] = await Promise.all([
        api.get('/swap-requests/incoming'),
        api.get('/swap-requests/outgoing')
      ]);
      setIncomingRequests(incoming.data);
      setOutgoingRequests(outgoing.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleResponse = async (requestId, accepted) => {
    try {
      await api.post(`/swap-response/${requestId}`, { accepted });
      alert(accepted ? 'Swap accepted!' : 'Swap rejected');
      fetchRequests();
    } catch (error) {
      alert('Error responding to request');
    }
  };

  return (
    <div>
      <h2>Swap Requests</h2>

      <div style={{ marginBottom: '3rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Incoming Requests</h3>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          Others want to swap with you
        </p>
        
        {incomingRequests.length === 0 ? (
          <div className="empty-state">
            <p>No incoming requests</p>
          </div>
        ) : (
          <div className="events-list">
            {incomingRequests.map((request) => (
              <div key={request._id} className="event-card">
                <h4 style={{ marginBottom: '1rem' }}>
                  {request.requesterId.name} wants to swap
                </h4>
                
                <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <strong>They offer:</strong>
                    <div style={{ marginTop: '0.5rem', color: '#6b7280' }}>
                      {request.mySlotId.title}
                      <br />
                      {new Date(request.mySlotId.startTime).toLocaleString()}
                    </div>
                  </div>
                  
                  <div>
                    <strong>For your slot:</strong>
                    <div style={{ marginTop: '0.5rem', color: '#6b7280' }}>
                      {request.theirSlotId.title}
                      <br />
                      {new Date(request.theirSlotId.startTime).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="event-actions">
                  <button
                    className="btn-small btn-success"
                    onClick={() => handleResponse(request._id, true)}
                  >
                    Accept
                  </button>
                  <button
                    className="btn-small btn-danger"
                    onClick={() => handleResponse(request._id, false)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 style={{ marginBottom: '1rem' }}>Outgoing Requests</h3>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          Swaps you requested from others
        </p>
        
        {outgoingRequests.length === 0 ? (
          <div className="empty-state">
            <p>No outgoing requests</p>
          </div>
        ) : (
          <div className="events-list">
            {outgoingRequests.map((request) => (
              <div key={request._id} className="event-card">
                <h4 style={{ marginBottom: '1rem' }}>
                  Waiting for {request.receiverId.name} to respond
                </h4>
                
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <strong>You offered:</strong>
                    <div style={{ marginTop: '0.5rem', color: '#6b7280' }}>
                      {request.mySlotId.title}
                      <br />
                      {new Date(request.mySlotId.startTime).toLocaleString()}
                    </div>
                  </div>
                  
                  <div>
                    <strong>For their slot:</strong>
                    <div style={{ marginTop: '0.5rem', color: '#6b7280' }}>
                      {request.theirSlotId.title}
                      <br />
                      {new Date(request.theirSlotId.startTime).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', color: '#92400e', background: '#fef3c7', padding: '0.5rem', borderRadius: '4px' }}>
                  Status: Pending...
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Requests;
