
import { useEffect, useState } from 'react';
import { api } from './api';
import './Bookings.css';

export default function Bookings({ user }) {
    const [bookings, setBookings] = useState([]);
    const [equipment, setEquipment] = useState([]);

    const [equipmentId, setEquipmentId] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [actionBookingId, setActionBookingId] = useState(null);
    const [actionType, setActionType] = useState('');
    const [releaseDate, setReleaseDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [fuelNotes, setFuelNotes] = useState('');
    const [conditionNotes, setConditionNotes] = useState('');

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const isManager = user?.role === 'manager';

    function getLocalDateTime() {
        const now = new Date();
        const offset = now.getTimezoneOffset();
        return new Date(now.getTime() - offset * 60000)
            .toISOString()
            .slice(0, 16);
    }

    function formatDateTime(value) {
        if (!value) return null;
        return value.replace('T', ' ') + ':00';
    }

    // Load bookings and equipment
    async function loadData() {
        setLoading(true);
        setError('');

        try {
            const bookingResult = await api.get('bookings.php');
            const equipmentResult = await api.get('equipment.php');

            setBookings(
                Array.isArray(bookingResult)
                    ? bookingResult
                    : bookingResult.bookings || []
            );

            setEquipment(
                Array.isArray(equipmentResult)
                    ? equipmentResult
                    : equipmentResult.equipment || []
            );
        } catch (err) {
            setError(err.message || 'Unable to load booking information.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    // Member submits a booking
    async function handleSubmit(event) {
        event.preventDefault();

        setMessage('');
        setError('');

        if (!equipmentId || !startDate || !endDate) {
            setError('Please complete all booking fields.');
            return;
        }

        if (startDate > endDate) {
            setError('End date cannot be earlier than start date.');
            return;
        }

        setSubmitting(true);

        try {
            const result = await api.post('bookings.php', {
                equipment_id: Number(equipmentId),
                start_date: startDate,
                end_date: endDate
            });

            setMessage(result.message || 'Booking request submitted!');

            setEquipmentId('');
            setStartDate('');
            setEndDate('');

            await loadData();
        } catch (err) {
            setError(err.message || 'Unable to submit booking.');
        } finally {
            setSubmitting(false);
        }
    }

    // Manager approves or rejects a booking
    async function updateStatus(id, status) {
        setMessage('');
        setError('');

        try {
            const result = await api.put('bookings.php', {
                id,
                status
            });

            setMessage(result.message || 'Booking updated successfully.');

            await loadData();
        } catch (err) {
            setError(err.message || 'Unable to update booking.');
        }
    }

    // Open release or return form
    function openActionForm(booking, type) {
        setActionBookingId(booking.id);
        setActionType(type);
        setReleaseDate(
            booking.release_date
                ? booking.release_date.replace(' ', 'T').slice(0, 16)
                : getLocalDateTime()
        );
        setReturnDate(getLocalDateTime());
        setFuelNotes(booking.fuel_notes || '');
        setConditionNotes(booking.condition_notes || '');
        setMessage('');
        setError('');
    }

    function closeActionForm() {
        setActionBookingId(null);
        setActionType('');
        setFuelNotes('');
        setConditionNotes('');
    }

    // Save equipment release or return
    async function handleEquipmentAction(event) {
        event.preventDefault();

        setMessage('');
        setError('');

        if (actionType === 'release' && !releaseDate) {
            setError('Please enter the equipment release date and time.');
            return;
        }

        if (actionType === 'return' && !returnDate) {
            setError('Please enter the equipment return date and time.');
            return;
        }

        if (actionType === 'return' && !conditionNotes.trim()) {
            setError('Please enter the equipment condition notes.');
            return;
        }

        const booking = bookings.find(
            item => Number(item.id) === Number(actionBookingId)
        );

        if (!booking) {
            setError('Booking record not found.');
            return;
        }

        setSubmitting(true);

        try {
            const payload = {
                id: actionBookingId,
                status: actionType === 'release' ? 'approved' : 'completed',
                release_date: actionType === 'release'
                    ? formatDateTime(releaseDate)
                    : booking.release_date,
                return_date: actionType === 'return'
                    ? formatDateTime(returnDate)
                    : booking.return_date,
                fuel_notes: actionType === 'return'
                    ? fuelNotes.trim()
                    : booking.fuel_notes || '',
                condition_notes: actionType === 'return'
                    ? conditionNotes.trim()
                    : booking.condition_notes || ''
            };

            const result = await api.put('bookings.php', payload);

            setMessage(
                result.message ||
                (actionType === 'release'
                    ? 'Equipment release recorded successfully!'
                    : 'Equipment return recorded successfully!')
            );

            closeActionForm();
            await loadData();
        } catch (err) {
            setError(err.message || 'Unable to save equipment record.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="bookings-page">

            <div className="bookings-heading">
                <div>
                    <h1>{isManager ? 'Booking Requests' : 'My Bookings'}</h1>

                    <p>
                        {isManager
                            ? 'Review and manage equipment booking requests.'
                            : 'Request farm equipment and track your booking status.'}
                    </p>
                </div>

                <button
                    className="booking-refresh"
                    onClick={loadData}
                    type="button"
                >
                    Refresh
                </button>
            </div>

            {message && (
                <div className="booking-message success">
                    {message}
                </div>
            )}

            {error && (
                <div className="booking-message error">
                    {error}
                </div>
            )}

            {!isManager && (
                <section className="booking-form-card">
                    <h2>Request Equipment</h2>
                    <p>Choose equipment and your preferred rental dates.</p>

                    <form onSubmit={handleSubmit}>

                        <div className="booking-field">
                            <label>Equipment</label>

                            <select
                                value={equipmentId}
                                onChange={(e) => setEquipmentId(e.target.value)}
                                required
                            >
                                <option value="">Select equipment</option>

                                {equipment
                                    .filter(item => item.availability === 'available')
                                    .map(item => (
                                        <option key={item.id} value={item.id}>
                                            {item.equipment_name} - ₱
                                            {Number(item.rental_rate).toLocaleString('en-PH')}
                                            /day
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div className="booking-date-fields">

                            <div className="booking-field">
                                <label>Start Date</label>

                                <input
                                    type="date"
                                    value={startDate}
                                    min={new Date().toLocaleDateString('en-CA')}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="booking-field">
                                <label>End Date</label>

                                <input
                                    type="date"
                                    value={endDate}
                                    min={startDate || new Date().toLocaleDateString('en-CA')}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    required
                                />
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="booking-submit"
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit Booking Request'}
                        </button>

                    </form>
                </section>
            )}

            <section className="booking-list-card">
                <div className="booking-list-heading">
                    <h2>{isManager ? 'All Booking Requests' : 'Booking History'}</h2>
                    <span>{bookings.length} total</span>
                </div>

                {loading ? (
                    <p className="booking-empty">Loading bookings...</p>
                ) : bookings.length === 0 ? (
                    <p className="booking-empty">
                        {isManager
                            ? 'There are no booking requests yet.'
                            : 'You have not submitted any bookings yet.'}
                    </p>
                ) : (
                    <div className="booking-table-wrapper">
                        <table className="booking-table">
                            <thead>
                                <tr>
                                    {isManager && <th>Member</th>}
                                    <th>Equipment</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Status</th>
                                    {isManager && <th>Action</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {bookings.map(booking => (
                                    <tr key={booking.id}>
                                        {isManager && (
                                            <td>
                                                {booking.member_name || `Member #${booking.member_id}`}
                                            </td>
                                        )}

                                        <td>
                                            {booking.equipment_name || `Equipment #${booking.equipment_id}`}
                                        </td>

                                        <td>{booking.start_date}</td>
                                        <td>{booking.end_date}</td>

                                        <td>
                                            <span className={`booking-status ${booking.status}`}>
                                                {booking.status}
                                            </span>
                                        </td>

                                        {isManager && (
                                            <td>
                                                {booking.status === 'pending' ? (
                                                    <div className="booking-actions">
                                                        <button
                                                            className="approve-button"
                                                            onClick={() => updateStatus(booking.id, 'approved')}
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="reject-button"
                                                            onClick={() => updateStatus(booking.id, 'rejected')}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : booking.status === 'approved' ? (
                                                    <div className="booking-actions">
                                                        {!booking.release_date ? (
                                                            <button
                                                                className="release-button"
                                                                onClick={() => openActionForm(booking, 'release')}
                                                            >
                                                                Record Release
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="return-button"
                                                                onClick={() => openActionForm(booking, 'return')}
                                                            >
                                                                Record Return
                                                            </button>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="booking-no-action">
                                                        No action
                                                    </span>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {actionBookingId && (
                <section className="equipment-record-form">
                    <h2>
                        {actionType === 'release'
                            ? 'Record Equipment Release'
                            : 'Record Equipment Return'}
                    </h2>

                    <p>
                        Booking #{actionBookingId}
                    </p>

                    <form onSubmit={handleEquipmentAction}>

                        {actionType === 'release' ? (
                            <div className="booking-field">
                                <label>Release Date and Time</label>
                                <input
                                    type="datetime-local"
                                    value={releaseDate}
                                    onChange={(e) => setReleaseDate(e.target.value)}
                                    required
                                />
                            </div>
                        ) : (
                            <>
                                <div className="booking-field">
                                    <label>Return Date and Time</label>
                                    <input
                                        type="datetime-local"
                                        value={returnDate}
                                        onChange={(e) => setReturnDate(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="booking-field">
                                    <label>Fuel Notes</label>
                                    <textarea
                                        value={fuelNotes}
                                        onChange={(e) => setFuelNotes(e.target.value)}
                                        placeholder="Example: Returned with half tank of fuel."
                                        rows="3"
                                    />
                                </div>

                                <div className="booking-field">
                                    <label>Equipment Condition Notes</label>
                                    <textarea
                                        value={conditionNotes}
                                        onChange={(e) => setConditionNotes(e.target.value)}
                                        placeholder="Describe the condition of the returned equipment."
                                        rows="3"
                                        required
                                    />
                                </div>
                            </>
                        )}

                        <div className="booking-actions">
                            <button
                                type="submit"
                                className="approve-button"
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'Saving...'
                                    : actionType === 'release'
                                        ? 'Save Release'
                                        : 'Save Return'}
                            </button>

                            <button
                                type="button"
                                className="reject-button"
                                onClick={closeActionForm}
                            >
                                Cancel
                            </button>
                        </div>

                    </form>
                </section>
            )}

        </div>
    );
}
