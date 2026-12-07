
import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Status =
  | 'New'
  | 'Triaged'
  | 'Assigned'
  | 'In Progress'
  | 'On Hold'
  | 'Resolved'
  | 'Closed'

type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'

type Ticket = {
  id: string
  apiId: string
  title: string
  property: string
  resident: string
  category: string
  priority: Priority
  status: Status
  date: string
  description: string
}

type ApiTicket = {
  id: string
  title: string
  description: string
  propertyId: string
  status: string
  priority: string
  createdAt: string
  createdById: string
}

const PROPERTY_ID = '33333333-3333-4333-8333-333333333333'

const statusFromApi: Record<string, Status> = {
  NEW: 'New',
  TRIAGED: 'Triaged',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  ON_HOLD: 'On Hold',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
}

const statusToApi: Record<Status, string> = {
  New: 'NEW',
  Triaged: 'TRIAGED',
  Assigned: 'ASSIGNED',
  'In Progress': 'IN_PROGRESS',
  'On Hold': 'ON_HOLD',
  Resolved: 'RESOLVED',
  Closed: 'CLOSED',
}

const priorityFromApi: Record<string, Priority> = {
  LOW: 'Low',
  NORMAL: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
}

const priorityToApi: Record<Priority, string> = {
  Low: 'LOW',
  Medium: 'NORMAL',
  High: 'HIGH',
  Urgent: 'URGENT',
}

function mapTicket(ticket: ApiTicket): Ticket {
  return {
    id: `TKT-${ticket.id.slice(0, 8).toUpperCase()}`,
    apiId: ticket.id,
    title: ticket.title,
    property: 'Greenfield Apartments',
    resident: 'Demo Resident',
    category: 'Maintenance',
    priority: priorityFromApi[ticket.priority] ?? 'Medium',
    status: statusFromApi[ticket.status] ?? 'New',
    date: new Date(ticket.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    description: ticket.description,
  }
}

function App() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [activeNav, setActiveNav] = useState('Overview')
  const [showForm, setShowForm] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)

  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newProperty, setNewProperty] = useState('')
  const [newCategory, setNewCategory] = useState('General')
  const [newPriority, setNewPriority] = useState<Priority>('Medium')

  useEffect(() => {
    async function loadTickets() {
      try {
        const response = await fetch('/tickets')

        if (!response.ok) {
          throw new Error('Could not load tickets')
        }

        const data: ApiTicket[] = await response.json()
        setTickets(data.map(mapTicket))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    loadTickets()
  }, [])

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesFilter = filter === 'All' || ticket.status === filter
      const query = search.toLowerCase()

      const matchesSearch =
        ticket.title.toLowerCase().includes(query) ||
        ticket.id.toLowerCase().includes(query) ||
        ticket.resident.toLowerCase().includes(query) ||
        ticket.property.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [tickets, filter, search])

  const createTicket = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch('/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: PROPERTY_ID,
          title: newTitle.trim(),
          description: newDescription.trim(),
          priority: priorityToApi[newPriority],
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create ticket')
      }

      const data: ApiTicket = await response.json()
      const createdTicket = mapTicket(data)

      setTickets((current) => [createdTicket, ...current])

      setNewTitle('')
      setNewDescription('')
      setNewProperty('')
      setNewCategory('General')
      setNewPriority('Medium')
      setShowForm(false)
      setFilter('All')
      setActiveNav('Tickets')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const updateStatus = async (ticketId: string, status: Status) => {
    const currentTicket = tickets.find((ticket) => ticket.id === ticketId)

    if (!currentTicket) return

    setError('')

    try {
      const response = await fetch(`/tickets/${currentTicket.apiId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusToApi[status] }),
      })

      if (!response.ok) {
        throw new Error('Failed to update ticket status')
      }

      const data: ApiTicket = await response.json()
      const updatedTicket = mapTicket(data)

      setTickets((current) =>
        current.map((ticket) =>
          ticket.id === ticketId ? updatedTicket : ticket,
        ),
      )

      setSelectedTicket(updatedTicket)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  const newCount = tickets.filter((ticket) => ticket.status === 'New').length
  const progressCount = tickets.filter((ticket) => ticket.status === 'In Progress').length
  const resolvedCount = tickets.filter((ticket) => ticket.status === 'Resolved').length
  const urgentCount = tickets.filter(
    (ticket) => ticket.priority === 'Urgent' && ticket.status !== 'Resolved',
  ).length

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">D</div>
          <div>
            <h1>DeskOps</h1>
            <span>FACILITY MANAGEMENT</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {[
            { name: 'Overview', icon: '▦' },
            { name: 'Tickets', icon: '▤' },
            { name: 'Properties', icon: '⌂' },
            { name: 'Residents', icon: '♙' },
          ].map((item) => (
            <button
              className={`nav-item ${activeNav === item.name ? 'active' : ''}`}
              key={item.name}
              onClick={() => {
                setActiveNav(item.name)
                setSelectedTicket(null)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {item.name === 'Tickets' && (
                <span className="nav-count">{tickets.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need help?</strong>
            <p>Visit our help centre for support.</p>
            <button onClick={() => alert('Help centre coming soon.')}>
              Open help centre ↗
            </button>
          </div>

          <div className="profile">
            <div className="avatar">AD</div>
            <div className="profile-info">
              <strong>Demo Resident</strong>
              <span>Resident</span>
            </div>
            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {activeNav}
          </div>

          <div className="topbar-right">
            <span className="demo-label">DEMO WORKSPACE</span>
            <button className="notification-button" aria-label="Notifications">
              ♧<i />
            </button>
            <div className="top-avatar">DR</div>
          </div>
        </header>

        <div className="page-content">
          {loading && <p className="muted">Loading tickets...</p>}

          {error && (
            <p role="alert" style={{ color: '#c0392b', marginBottom: 16 }}>
              {error}
            </p>
          )}

          {selectedTicket ? (
            <section className="ticket-detail">
              <button
                className="back-button"
                onClick={() => setSelectedTicket(null)}
              >
                ← Back to tickets
              </button>

              <div className="detail-heading">
                <div>
                  <span className="eyebrow">{selectedTicket.id}</span>
                  <h2>{selectedTicket.title}</h2>
                  <p className="muted">
                    {selectedTicket.property} · Submitted by {selectedTicket.resident}
                  </p>
                </div>

                <span
                  className={`status-badge status-${selectedTicket.status
                    .toLowerCase()
                    .replace(' ', '-')}`}
                >
                  {selectedTicket.status}
                </span>
              </div>

              <div className="detail-grid">
                <div className="detail-card">
                  <span className="eyebrow">TICKET INFORMATION</span>

                  <div className="detail-row">
                    <span>Category</span>
                    <strong>{selectedTicket.category}</strong>
                  </div>

                  <div className="detail-row">
                    <span>Priority</span>
                    <strong
                      className={`priority-text priority-${selectedTicket.priority.toLowerCase()}`}
                    >
                      {selectedTicket.priority}
                    </strong>
                  </div>

                  <div className="detail-row">
                    <span>Created</span>
                    <strong>{selectedTicket.date}</strong>
                  </div>

                  <div className="detail-row">
                    <span>Property</span>
                    <strong>{selectedTicket.property}</strong>
                  </div>

                  <div className="detail-row">
                    <span>Resident</span>
                    <strong>{selectedTicket.resident}</strong>
                  </div>

                  <div className="detail-row">
                    <span>Description</span>
                    <strong>{selectedTicket.description}</strong>
                  </div>
                </div>

                <div className="detail-card">
                  <span className="eyebrow">UPDATE STATUS</span>
                  <p className="muted">
                    Change the current status of this ticket.
                  </p>

                  <div className="status-actions">
                    {(
                      [
                        'New',
                        'Triaged',
                        'Assigned',
                        'In Progress',
                        'On Hold',
                        'Resolved',
                        'Closed',
                      ] as Status[]
                    ).map((status) => (
                      <button
                        key={status}
                        className={
                          selectedTicket.status === status
                            ? 'status-choice selected'
                            : 'status-choice'
                        }
                        onClick={() => updateStatus(selectedTicket.id, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <p className="eyebrow">MONDAY, DECEMBER 7, 2026</p>
                  <h2>
                    {activeNav === 'Overview'
                      ? 'Welcome to DeskOps'
                      : activeNav}
                  </h2>
                  <p className="muted">
                    {activeNav === 'Overview'
                      ? "Here's what's happening across your properties today."
                      : `Manage your ${activeNav.toLowerCase()} in one place.`}
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
                >
                  <span>＋</span> Create ticket
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total tickets</span>
                    <span className="stat-icon purple">▤</span>
                  </div>
                  <strong>{tickets.length}</strong>
                  <p>
                    <span>Recorded in the database</span>
                  </p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>New tickets</span>
                    <span className="stat-icon blue">✳</span>
                  </div>
                  <strong>{newCount}</strong>
                  <p><span>Awaiting review</span></p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>In progress</span>
                    <span className="stat-icon orange">◷</span>
                  </div>
                  <strong>{progressCount}</strong>
                  <p><span>Currently being handled</span></p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Resolved</span>
                    <span className="stat-icon green">✓</span>
                  </div>
                  <strong>{resolvedCount}</strong>
                  <p><span>Successfully completed</span></p>
                </div>
              </section>

              <section className="attention-banner">
                <div className="attention-symbol">!</div>
                <div>
                  <strong>
                    {urgentCount} urgent{' '}
                    {urgentCount === 1 ? 'ticket needs' : 'tickets need'} attention
                  </strong>
                  <p>
                    Review high-priority maintenance requests to keep your
                    properties running smoothly.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFilter('All')
                    setSearch('')
                    setActiveNav('Tickets')
                  }}
                >
                  Review tickets →
                </button>
              </section>

              <section className="tickets-section">
                <div className="section-heading">
                  <div>
                    <h3>Recent tickets</h3>
                    <p className="muted">
                      Track and manage maintenance requests.
                    </p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActiveNav('Tickets')}
                  >
                    View all tickets →
                  </button>
                </div>

                <div className="table-toolbar">
                  <div className="search-box">
                    <span>⌕</span>
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search tickets..."
                    />
                  </div>

                  <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                  >
                    <option value="All">All statuses</option>
                    <option value="New">New</option>
                    <option value="Triaged">Triaged</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In progress</option>
                    <option value="On Hold">On hold</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Ticket</th>
                        <th>Property / Resident</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Created</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredTickets.map((ticket) => (
                        <tr
                          key={ticket.apiId}
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          <td>
                            <strong className="ticket-id">{ticket.id}</strong>
                            <span className="ticket-title">{ticket.title}</span>
                          </td>

                          <td>
                            <strong>{ticket.property}</strong>
                            <span className="cell-subtitle">
                              {ticket.resident}
                            </span>
                          </td>

                          <td>{ticket.category}</td>

                          <td>
                            <span
                              className={`priority priority-${ticket.priority.toLowerCase()}`}
                            >
                              <i />
                              {ticket.priority}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`status-badge status-${ticket.status
                                .toLowerCase()
                                .replace(' ', '-')}`}
                            >
                              {ticket.status}
                            </span>
                          </td>

                          <td className="date-cell">{ticket.date}</td>
                        </tr>
                      ))}

                      {filteredTickets.length === 0 && !loading && (
                        <tr>
                          <td colSpan={6} className="empty-state">
                            No tickets match your search.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  Showing {filteredTickets.length} of {tickets.length} tickets
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {showForm && (
        <div
          className="modal-backdrop"
          onClick={() => setShowForm(false)}
        >
          <section
            className="ticket-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">NEW REQUEST</span>
                <h3>Create a ticket</h3>
              </div>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={createTicket}>
              <label>
                Issue title
                <input
                  required
                  value={newTitle}
                  onChange={(event) => setNewTitle(event.target.value)}
                  placeholder="e.g. Leaking kitchen tap"
                />
              </label>

              <label>
                Description
                <textarea
                  required
                  value={newDescription}
                  onChange={(event) => setNewDescription(event.target.value)}
                  placeholder="Describe the maintenance issue..."
                />
              </label>

              <label>
                Property
                <input
                  value="Greenfield Apartments"
                  disabled
                  readOnly
                />
              </label>

              <label>
                Category
                <select
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                >
                  <option>General</option>
                  <option>Plumbing</option>
                  <option>Electrical</option>
                  <option>HVAC</option>
                  <option>Maintenance</option>
                </select>
              </label>

              <label>
                Priority
                <select
                  value={newPriority}
                  onChange={(event) =>
                    setNewPriority(event.target.value as Priority)
                  }
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Create ticket
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
