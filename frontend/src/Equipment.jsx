
import { useState } from 'react'
import { api } from './api.js'
import './Equipment.css'

export default function Equipment({
  user,
  equipment,
  loading,
  error,
  onRefresh
}) {
  const isManager = user.role === 'manager'

  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [rate, setRate] = useState('')
  const [availability, setAvailability] = useState('available')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')

  function resetForm() {
    setEditingId(null)
    setName('')
    setRate('')
    setAvailability('available')
    setFormError('')
    setMessage('')
  }

  function startEdit(item) {
    setEditingId(item.id)
    setName(item.equipment_name)
    setRate(item.rental_rate)
    setAvailability(item.availability)
    setFormError('')
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setFormError('')
    setMessage('')

    if (!name.trim() || rate === '' || !Number.isFinite(Number(rate)) || Number(rate) < 0) {
      setFormError('Please enter a valid equipment name and rental rate.')
      return
    }

    const equipmentData = {
      equipment_name: name.trim(),
      rental_rate: Number(rate),
      availability
    }

    try {
      setSaving(true)

      if (editingId) {
        await api.put('equipment.php', {
          id: editingId,
          ...equipmentData
        })
        setMessage('Equipment updated successfully!')
      } else {
        await api.post('equipment.php', equipmentData)
        setMessage('Equipment added successfully!')
      }

      setEditingId(null)
      setName('')
      setRate('')
      setAvailability('available')

      await onRefresh()
    } catch (err) {
      setFormError(err.message || 'Unable to save equipment.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, equipmentName) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${equipmentName}?`
    )

    if (!confirmed) return

    setFormError('')
    setMessage('')

    try {
      await api.del('equipment.php', { id })
      setMessage('Equipment deleted successfully!')
      await onRefresh()
    } catch (err) {
      setFormError(err.message || 'Unable to delete equipment.')
    }
  }

  return (
    <section className="equipment-management">

      {isManager && (
        <div className="equipment-form-panel">
          <h3>{editingId ? 'Edit Equipment' : 'Add New Equipment'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="equipment-form-grid">
              <div className="equipment-field">
                <label>Equipment Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hand Tractor 3"
                  required
                />
              </div>

              <div className="equipment-field">
                <label>Rental Rate (₱ per day)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="e.g. 1000"
                  required
                />
              </div>

              <div className="equipment-field">
                <label>Availability</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            <div className="equipment-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Equipment'
                    : 'Add Equipment'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="equipment-cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {message && (
        <p className="equipment-success">{message}</p>
      )}

      {formError && (
        <p className="equipment-error">{formError}</p>
      )}

      {loading ? (
        <p>Loading equipment...</p>
      ) : error ? (
        <p className="equipment-error">{error}</p>
      ) : equipment.length === 0 ? (
        <p>No equipment records found.</p>
      ) : (
        <div className="equipment-grid">
          {equipment.map((item) => (
            <div className="equipment-card" key={item.id}>
              <div className="equipment-image">
                <span>🚜</span>
                <span
                  className={`equipment-status ${
                    String(item.availability).toLowerCase()
                  }`}
                >
                  {item.availability}
                </span>
              </div>

              <div className="equipment-info">
                <span className="equipment-category">
                  FARM EQUIPMENT
                </span>

                <h3>{item.equipment_name}</h3>

                <div className="equipment-bottom">
                  <div>
                    <small>Rental Rate</small>
                    <h4>
                      ₱{Number(item.rental_rate).toLocaleString()}
                      <span> / day</span>
                    </h4>
                  </div>
                </div>

                {isManager && (
                  <div className="equipment-actions">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="equipment-delete-btn"
                      onClick={() => handleDelete(item.id, item.equipment_name)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
