
import { useEffect, useState } from 'react'
import { api } from './api.js'
import './Reports.css'

export default function Reports() {
  const [summary, setSummary] = useState(null)
  const [unpaidRentals, setUnpaidRentals] = useState([])
  const [equipmentUsage, setEquipmentUsage] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadReports() {
    try {
      setLoading(true)
      setError('')

      const data = await api.get('reports.php')

      setSummary(data.summary)
      setUnpaidRentals(data.unpaid_rentals || [])
      setEquipmentUsage(data.equipment_usage || [])
    } catch (err) {
      setError(err.message || 'Unable to load reports.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  function formatMoney(amount) {
    return '₱' + Number(amount || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  if (loading) {
    return <p>Loading reports...</p>
  }

  if (error) {
    return (
      <div className="reports-error">
        <p>{error}</p>
        <button onClick={loadReports}>Try Again</button>
      </div>
    )
  }

  if (!summary) {
    return <p>No report data available.</p>
  }

  return (
    <section className="reports-container">

      <div className="reports-heading">
        <div>
          <h2>Reports Overview</h2>
          <p>Summary of equipment, bookings, and payments.</p>
        </div>

        <button onClick={loadReports}>Refresh Reports</button>
      </div>

      {/* Summary Cards */}
      <div className="reports-summary">

        <div className="report-card">
          <span>Total Equipment</span>
          <h3>{summary.total_equipment}</h3>
        </div>

        <div className="report-card">
          <span>Total Bookings</span>
          <h3>{summary.total_bookings}</h3>
        </div>

        <div className="report-card">
          <span>Pending Bookings</span>
          <h3>{summary.pending_bookings}</h3>
        </div>

        <div className="report-card">
          <span>Approved Bookings</span>
          <h3>{summary.approved_bookings}</h3>
        </div>

        <div className="report-card">
          <span>Completed Bookings</span>
          <h3>{summary.completed_bookings}</h3>
        </div>

        <div className="report-card">
          <span>Total Paid</span>
          <h3>{formatMoney(summary.total_paid)}</h3>
        </div>

        <div className="report-card unpaid-card">
          <span>Total Unpaid</span>
          <h3>{formatMoney(summary.total_unpaid)}</h3>
        </div>

      </div>

      {/* Equipment Usage Report */}
      <div className="unpaid-section usage-section">
        <div className="unpaid-heading">
          <h2>Equipment Usage Report</h2>
          <span>{equipmentUsage.length} equipment record(s)</span>
        </div>

        {equipmentUsage.length === 0 ? (
          <p>No equipment usage records found.</p>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Total Bookings</th>
                  <th>Approved</th>
                  <th>Completed</th>
                  <th>Total Rental Days</th>
                </tr>
              </thead>

              <tbody>
                {equipmentUsage.map((item) => (
                  <tr key={item.equipment_id}>
                    <td>{item.equipment_name}</td>
                    <td>{Number(item.total_bookings || 0)}</td>
                    <td>{Number(item.approved_bookings || 0)}</td>
                    <td>{Number(item.completed_bookings || 0)}</td>
                    <td>{Number(item.total_rental_days || 0)} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Unpaid Rentals */}
      <div className="unpaid-section">
        <div className="unpaid-heading">
          <h2>Unpaid Rentals</h2>
          <span>{unpaidRentals.length} unpaid record(s)</span>
        </div>

        {unpaidRentals.length === 0 ? (
          <p className="no-unpaid">
            There are no unpaid rental records.
          </p>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Equipment</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Amount</th>
                  <th>Payment Status</th>
                </tr>
              </thead>

              <tbody>
                {unpaidRentals.map((rental) => (
                  <tr key={rental.payment_id}>
                    <td>{rental.member_name}</td>
                    <td>{rental.equipment_name}</td>
                    <td>{rental.start_date}</td>
                    <td>{rental.end_date}</td>
                    <td>{formatMoney(rental.amount)}</td>
                    <td>
                      <span className="unpaid-status">
                        {rental.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </section>
  )
}
