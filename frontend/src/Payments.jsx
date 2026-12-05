
import { useEffect, useState } from 'react';
import { api } from './api.js'
import './Payments.css';

function Payments({ user }) {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updating, setUpdating] = useState(null);

    const isManager = user?.role === 'manager';

    // LOAD PAYMENT RECORDS
    const loadPayments = async () => {
        try {
            setLoading(true);
            setError('');

            const result = await api.get('payments.php');

            setPayments(result.payments || []);

        } catch (err) {
            setError(err.message || 'Unable to load payment records.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPayments();
    }, []);

    // MARK PAYMENT AS PAID
    const markAsPaid = async (payment) => {
        const confirmed = window.confirm(
            'Are you sure you want to mark this payment as paid?'
        );

        if (!confirmed) return;

        try {
            setUpdating(payment.id);
            setError('');

            await api.put('payments.php', {
                id: payment.id,
                amount: payment.amount,
                payment_status: 'paid'
            });

            alert('Payment successfully recorded!');

            await loadPayments();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to update payment.'
            );
        } finally {
            setUpdating(null);
        }
    };

    // FORMAT AMOUNT
    const formatAmount = (amount) => {
        return Number(amount).toLocaleString('en-PH', {
            style: 'currency',
            currency: 'PHP'
        });
    };

    // COUNT PAYMENT STATUS
    const paidCount = payments.filter(
        payment => payment.payment_status === 'paid'
    ).length;

    const unpaidCount = payments.filter(
        payment => payment.payment_status === 'unpaid'
    ).length;

    if (loading) {
        return (
            <div className="payments-page">
                <p className="payments-message">
                    Loading payments...
                </p>
            </div>
        );
    }

    return (
        <div className="payments-page">

            <div className="payments-header">
                <div>
                    <h1>{isManager ? 'Payments' : 'My Payments'}</h1>
                    <p>
                        {isManager
                            ? 'Monitor and manage rental payments.'
                            : 'View your rental payment records.'}
                    </p>
                </div>

                <button
                    className="payments-refresh"
                    onClick={loadPayments}
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <div className="payments-error">
                    {error}
                </div>
            )}

            {/* PAYMENT SUMMARY */}

            <div className="payment-summary">

                <div className="payment-summary-card">
                    <span>Total Records</span>
                    <h2>{payments.length}</h2>
                </div>

                <div className="payment-summary-card">
                    <span>Paid</span>
                    <h2>{paidCount}</h2>
                </div>

                <div className="payment-summary-card">
                    <span>Unpaid</span>
                    <h2>{unpaidCount}</h2>
                </div>

            </div>

            {/* PAYMENT TABLE */}

            <div className="payments-table-container">

                <h2>Payment Records</h2>

                {payments.length === 0 ? (

                    <div className="payments-empty">
                        <p>No payment records found.</p>
                    </div>

                ) : (

                    <div className="payments-table-wrapper">

                        <table className="payments-table">

                            <thead>
                                <tr>
                                    <th>Booking ID</th>

                                    {isManager && (
                                        <th>Member</th>
                                    )}

                                    <th>Equipment</th>
                                    <th>Rental Period</th>
                                    <th>Amount</th>
                                    <th>Payment Date</th>
                                    <th>Status</th>

                                    {isManager && (
                                        <th>Action</th>
                                    )}
                                </tr>
                            </thead>

                            <tbody>

                                {payments.map(payment => (

                                    <tr key={payment.id}>

                                        <td>#{payment.booking_id}</td>

                                        {isManager && (
                                            <td>
                                                {payment.member_name || 'Unknown'}
                                            </td>
                                        )}

                                        <td>
                                            {payment.equipment_name || 'Equipment'}
                                        </td>

                                        <td>
                                            {payment.start_date} to {payment.end_date}
                                        </td>

                                        <td className="payment-amount">
                                            {formatAmount(payment.amount)}
                                        </td>

                                        <td>
                                            {payment.payment_date || 'Not paid yet'}
                                        </td>

                                        <td>
                                            <span className={`payment-status ${
                                                payment.payment_status
                                            }`}>
                                                {payment.payment_status}
                                            </span>
                                        </td>

                                        {isManager && (
                                            <td>
                                                {payment.payment_status === 'unpaid' ? (

                                                    <button
                                                        className="mark-paid-button"
                                                        onClick={() => markAsPaid(payment)}
                                                        disabled={updating === payment.id}
                                                    >
                                                        {updating === payment.id
                                                            ? 'Updating...'
                                                            : 'Mark as Paid'}
                                                    </button>

                                                ) : (

                                                    <span className="payment-complete">
                                                        Completed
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

            </div>

        </div>
    );
}

export default Payments;
