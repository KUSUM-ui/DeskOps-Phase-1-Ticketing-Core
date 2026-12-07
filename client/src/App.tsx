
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
  title: string
  property: string
  category: string
  priority: Priority
  status: Status
  date: string
  description: string
}

type ApiTicket = {
  title: string
  description: string
  status: string
  priority: string
  createdAt: string
  updatedAt: string
}

const statusFromApi: Record<string, Status> = {
  NEW: 'New',
  TRIAGED: 'Triaged',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  ON_HOLD: 'On Hold',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
}

const priorityFromApi: Record<string, Priority> = {
  LOW: 'Low',
  NORMAL: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
}

function mapTicket(ticket: ApiTicket, index: number): Ticket {
  return {
    id: `DEMO-${String(index + 1).padStart(3, '0')}`,
    title: ticket.title,
    property: 'Greenfield Apartments',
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
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)

  useEffect(() => {
    async function loadTickets() {
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
        const response = await fetch(`${API_BASE_URL}/demo/tickets`)

        if (!response.ok) {
          throw new Error('Could not load demo tickets')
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
        ticket.property.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [tickets, filter, search])

  const newCount = tickets.filter((ticket) => ticket.status === 'New').length
  const progressCount = tickets.filter(
    (ticket) => ticket.status === 'In Progress',
  ).length
  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === 'Resolved',
  ).length
  const urgentCount = tickets.filter(
    (ticket) =>
      ticket.priority === 'Urgent' && ticket.status !== 'Resolved',
  ).length

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: '2-digit',
    year: 'numeric',
  }).toUpperCase()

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
            <p>Explore the DeskOps ticketing demo.</p>
            <button onClick={() => alert('Thank you for exploring DeskOps!')}>
              Explore demo ↗
            </button>
          </div>

          <div className="profile">
            <div className="avatar">D</div>
            <div className="profile-info">
              <strong>Demo Workspace</strong>
              <span>Read-only access</span>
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
            <span className="demo-label">READ-ONLY DEMO</span>
            <div className="top-avatar">D</div>
          </div>
        </header>

        <div className="page-content">
          {loading && <p className="muted">Loading demo tickets...</p>}

          {error && (
            <p role="alert" style={{ color: '#c0392b', marginBottom: 16 }}>
              {error}
            </p>
          )}

          {!loading && !error && tickets.length === 0 && (
            <p className="muted">No demo tickets are currently available.</p>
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
                    {selectedTicket.property} · Demo maintenance request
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
                    <span>Description</span>
                    <strong>{selectedTicket.description}</strong>
                  </div>
                </div>

                <div className="detail-card">
                  <span className="eyebrow">DEMO ACCESS</span>
                  <p className="muted">
                    This is a read-only demonstration. Ticket information can
                    be viewed, but changes are disabled.
                  </p>
                  <span className="demo-label">READ-ONLY</span>
                </div>
              </div>
            </section>
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <p className="eyebrow">{today}</p>
                  <h2>
                    {activeNav === 'Overview'
                      ? 'Welcome to DeskOps'
                      : activeNav}
                  </h2>
                  <p className="muted">
                    {activeNav === 'Overview'
                      ? "Here's an overview of maintenance requests across your demo property."
                      : `Explore ${activeNav.toLowerCase()} in the DeskOps demo.`}
                  </p>
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total tickets</span>
                    <span className="stat-icon purple">▤</span>
                  </div>
                  <strong>{tickets.length}</strong>
                  <p><span>Sample tickets</span></p>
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
                    High-priority maintenance requests are highlighted for
                    easy review.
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
                      View sample maintenance requests and their current status.
                    </p>
                  </div>
                  <span className="demo-label">READ-ONLY</span>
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
                        <th>Property</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Created</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredTickets.map((ticket) => (
                        <tr
                          key={ticket.id}
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          <td>
                            <strong className="ticket-id">{ticket.id}</strong>
                            <span className="ticket-title">{ticket.title}</span>
                          </td>

                          <td>
                            <strong>{ticket.property}</strong>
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
    </div>
  )
}

export default App
