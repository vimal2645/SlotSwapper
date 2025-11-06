import { useState, useEffect } from 'react';
import api from '../utils/api';

function MyCalendar() {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', {
        title,
        startTime,
        endTime
      });
      setTitle('');
      setStartTime('');
      setEndTime('');
      setShowForm(false);
      fetchEvents();
    } catch (error) {
      alert('Error creating event');
    }
  };

  const handleMakeSwappable = async (eventId) => {
    try {
      await api.put(`/events/${eventId}`, { status: 'SWAPPABLE' });
      fetchEvents();
    } catch (error) {
      alert('Error updating event');
    }
  };

  const handleMakeBusy = async (eventId) => {
    try {
      await api.put(`/events/${eventId}`, { status: 'BUSY' });
      fetchEvents();
    } catch (error) {
      alert('Error updating event');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await api.delete(`/events/${eventId}`);
        fetchEvents();
      } catch (error) {
        alert('Error deleting event');
      }
    }
  };

  return (
    <div>
      <div className="events-header">
        <h2>My Calendar</h2>
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Create Event'}
        </button>
      </div>

      {showForm && (
        <div className="event-card" style={{ marginBottom: '2rem' }}>
          <h3>Create New Event</h3>
          <form onSubmit={handleCreateEvent}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Start Time</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn">Create</button>
          </form>
        </div>
      )}

      <div className="events-list">
        {events.length === 0 ? (
          <div className="empty-state">
            <p>No events yet. Create your first event!</p>
          </div>
        ) : (
          events.map((event) => (
            <div key={event._id} className="event-card">
              <div className="event-header">
                <h3 className="event-title">{event.title}</h3>
                <span className={`event-status status-${event.status}`}>
                  {event.status}
                </span>
              </div>
              <div className="event-time">
                {new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleString()}
              </div>
              <div className="event-actions">
                {event.status === 'BUSY' && (
                  <button
                    className="btn-small btn-success"
                    onClick={() => handleMakeSwappable(event._id)}
                  >
                    Make Swappable
                  </button>
                )}
                {event.status === 'SWAPPABLE' && (
                  <button
                    className="btn-small btn-secondary"
                    onClick={() => handleMakeBusy(event._id)}
                  >
                    Make Busy
                  </button>
                )}
                {event.status !== 'SWAP_PENDING' && (
                  <button
                    className="btn-small btn-danger"
                    onClick={() => handleDeleteEvent(event._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyCalendar;
