import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── tiny helpers ──────────────────────────────────────────────────────────────
function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function getTodayLabel() {
  const d = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
}

function getInitials(email = '') {
  return email.slice(0, 2).toUpperCase() || 'U';
}

// ── sub-components ────────────────────────────────────────────────────────────

function NavItem({ label, active, icon }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 10px', borderRadius: 8, cursor: 'pointer',
      fontSize: 14,
      color: active ? '#0F6E56' : '#888',
      background: active ? '#E1F5EE' : 'transparent',
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: 5, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? '#1D9E75' : '#e5e5e3',
      }}>
        {icon}
      </div>
      {label}
    </div>
  );
}

function StatCard({ label, value, change, changeType, fillPct, fillColor }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, padding: 16,
      border: '0.5px solid rgba(0,0,0,0.08)', flex: 1,
    }}>
      <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, color: '#1a1a1a', marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: changeType === 'up' ? '#0F6E56' : '#A32D2D' }}>{change}</div>
      <div style={{ height: 3, borderRadius: 2, marginTop: 10, background: '#f0f0f0' }}>
        <div style={{ height: '100%', borderRadius: 2, width: `${fillPct}%`, background: fillColor }} />
      </div>
    </div>
  );
}

function ActivityItem({ iconBg, iconStroke, text, time, iconPath }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
          stroke={iconStroke} strokeWidth="1.5">
          {iconPath}
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 13, color: '#1a1a1a', lineHeight: 1.4 }}>{text}</div>
        <div style={{ fontSize: 11, color: '#aaa', marginTop: 2 }}>{time}</div>
      </div>
    </div>
  );
}

function TaskItem({ done, text, badgeLabel, badgeStyle }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '10px 0', borderBottom: '0.5px solid rgba(0,0,0,0.06)',
    }}>
      <div style={{
        width: 16, height: 16, borderRadius: 4, flexShrink: 0,
        border: done ? 'none' : '1.5px solid #ccc',
        background: done ? '#1D9E75' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {done && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M2 5l2 2 4-4" stroke="#fff" strokeWidth="1.5" />
          </svg>
        )}
      </div>
      <span style={{
        fontSize: 13, flex: 1,
        color: done ? '#aaa' : '#1a1a1a',
        textDecoration: done ? 'line-through' : 'none',
      }}>
        {text}
      </span>
      <span style={{
        fontSize: 11, padding: '2px 8px', borderRadius: 20,
        fontWeight: 500, ...badgeStyle,
      }}>
        {badgeLabel}
      </span>
    </div>
  );
}

function QuickLink({ bg, strokeColor, label, svgPath }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '10px 0', borderBottom: '0.5px solid rgba(0,0,0,0.06)',
      cursor: 'pointer',
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: 7, flexShrink: 0,
        background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
          stroke={strokeColor} strokeWidth="1.5">
          {svgPath}
        </svg>
      </div>
      <span style={{ fontSize: 13, color: '#1a1a1a' }}>{label}</span>
    </div>
  );
}

// ── main dashboard ─────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const payload = token ? JSON.parse(atob(token.split('.')[1])) : {};
  const email = payload.email || '';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const barData = [
    { day: 'Mon', pct: 55 }, { day: 'Tue', pct: 80 },
    { day: 'Wed', pct: 45 }, { day: 'Thu', pct: 90 },
    { day: 'Fri', pct: 65 }, { day: 'Sat', pct: 30 },
    { day: 'Sun', pct: 20 },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f3', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', minHeight: '100vh' }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 220, flexShrink: 0, background: '#fff',
          borderRight: '0.5px solid rgba(0,0,0,0.08)',
          display: 'flex', flexDirection: 'column', padding: '24px 0',
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px 28px' }}>
            <div style={{
              width: 32, height: 32, background: '#1D9E75', borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 20 20" fill="#fff">
                <path d="M10 2L3 7v11h5v-5h4v5h5V7z" />
              </svg>
            </div>
            <span style={{ fontSize: 15, fontWeight: 500, color: '#1a1a1a' }}>Workspace</span>
          </div>

          {/* Nav */}
          <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <NavItem label="Overview" active
              icon={<svg width="12" height="12" viewBox="0 0 12 12" fill="#fff"><rect x="1" y="1" width="4" height="4" rx="1"/><rect x="7" y="1" width="4" height="4" rx="1"/><rect x="1" y="7" width="4" height="4" rx="1"/><rect x="7" y="7" width="4" height="4" rx="1"/></svg>}
            />
            <NavItem label="Projects"
              icon={<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" strokeWidth="1.5"><path d="M2 9h8M2 6h6M2 3h4" strokeLinecap="round"/></svg>}
            />
            <NavItem label="Team"
              icon={<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" strokeWidth="1.5"><circle cx="6" cy="4" r="2"/><path d="M2 10c0-2.2 1.8-4 4-4s4 1.8 4 4"/></svg>}
            />
          </div>

          <div style={{ padding: '16px 12px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ fontSize: 11, color: '#aaa', padding: '0 8px', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Analytics
            </div>
            <NavItem label="Reports"
              icon={<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" strokeWidth="1.5"><path d="M2 10 L4 6 L6 8 L8 4 L10 6"/></svg>}
            />
            <NavItem label="Billing"
              icon={<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" strokeWidth="1.5"><rect x="1.5" y="1.5" width="9" height="9" rx="1.5"/><path d="M1.5 5h9"/></svg>}
            />
          </div>

          <div style={{ marginTop: 'auto', padding: '16px 12px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <NavItem label="Settings"
              icon={<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#888" strokeWidth="1.5"><circle cx="6" cy="6" r="2"/><path d="M6 1v1M6 10v1M1 6h1M10 6h1M2.5 2.5l.7.7M8.8 8.8l.7.7M2.5 9.5l.7-.7M8.8 3.2l.7-.7"/></svg>}
            />
          </div>

          {/* User footer */}
          <div style={{ padding: '16px 12px 0' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: 10,
              borderRadius: 8, background: '#f5f5f3', cursor: 'pointer',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: '#1D9E75',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 500, color: '#fff', flexShrink: 0,
              }}>
                {getInitials(email)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {email}
                </div>
                <div style={{ fontSize: 11, color: '#aaa' }}>Member</div>
              </div>
            </div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Topbar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '20px 28px', background: '#fff',
            borderBottom: '0.5px solid rgba(0,0,0,0.08)',
          }}>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 500, color: '#1a1a1a', margin: 0 }}>
                {getGreeting()} 👋
              </h1>
              <p style={{ fontSize: 13, color: '#888', marginTop: 2 }}>{getTodayLabel()}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Notification bell */}
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                border: '0.5px solid rgba(0,0,0,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', position: 'relative', background: 'transparent',
              }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#888" strokeWidth="1.5">
                  <path d="M8 2a5 5 0 0 1 5 5v3l1 2H2l1-2V7a5 5 0 0 1 5-5z"/>
                  <path d="M6 13a2 2 0 0 0 4 0"/>
                </svg>
                <div style={{
                  width: 7, height: 7, background: '#E24B4A', borderRadius: '50%',
                  position: 'absolute', top: 6, right: 6,
                  border: '1.5px solid #fff',
                }} />
              </div>
              <button onClick={handleLogout} style={{
                background: '#1D9E75', color: '#fff', border: 'none',
                borderRadius: 8, padding: '7px 16px', fontSize: 13,
                fontWeight: 500, cursor: 'pointer',
              }}>
                Sign out
              </button>
            </div>
          </div>

          {/* Scrollable body */}
          <div style={{ flex: 1, padding: '24px 28px', overflowY: 'auto' }}>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
              <StatCard label="Total projects"   value="24"  change="+3 this month"  changeType="up"   fillPct={72} fillColor="#1D9E75" />
              <StatCard label="Tasks completed"  value="142" change="+18 this week"   changeType="up"   fillPct={60} fillColor="#1D9E75" />
              <StatCard label="Team members"     value="8"   change="+1 onboarded"   changeType="up"   fillPct={40} fillColor="#378ADD" />
              <StatCard label="Pending reviews"  value="5"   change="3 overdue"      changeType="down" fillPct={25} fillColor="#E24B4A" />
            </div>

            {/* Chart + Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16, marginBottom: 20 }}>

              {/* Bar chart */}
              <div style={{ background: '#fff', borderRadius: 12, border: '0.5px solid rgba(0,0,0,0.08)', padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1a1a1a', marginBottom: 16 }}>Weekly activity</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100 }}>
                  {barData.map(({ day, pct }) => (
                    <div key={day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                      <div style={{
                        width: '100%', borderRadius: '4px 4px 0 0',
                        height: `${pct}%`,
                        background: pct >= 75 ? '#1D9E75' : '#9FE1CB',
                      }} />
                      <span style={{ fontSize: 10, color: '#aaa' }}>{day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity feed */}
              <div style={{ background: '#fff', borderRadius: 12, border: '0.5px solid rgba(0,0,0,0.08)', padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1a1a1a', marginBottom: 16 }}>Recent activity</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <ActivityItem iconBg="#E1F5EE" iconStroke="#0F6E56" text='Task "API integration" completed' time="2 min ago" iconPath={<path d="M2 7l3 3 6-6"/>} />
                  <ActivityItem iconBg="#E6F1FB" iconStroke="#185FA5" text="Sam joined the workspace" time="1 hr ago" iconPath={<><circle cx="6.5" cy="4.5" r="2"/><path d="M2 11c0-2.5 2-4.5 4.5-4.5S11 8.5 11 11"/></>} />
                  <ActivityItem iconBg="#FAEEDA" iconStroke="#854F0B" text="Sprint review scheduled for Friday" time="3 hr ago" iconPath={<><rect x="2" y="3" width="9" height="7" rx="1"/><path d="M5 3V2M8 3V2"/></>} />
                </div>
              </div>
            </div>

            {/* Tasks + Quick links */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

              {/* Tasks */}
              <div style={{ background: '#fff', borderRadius: 12, border: '0.5px solid rgba(0,0,0,0.08)', padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1a1a1a', marginBottom: 4 }}>Today's tasks</div>
                <TaskItem done text="Review pull request #42"  badgeLabel="done"      badgeStyle={{ background: '#E1F5EE', color: '#0F6E56' }} />
                <TaskItem done text="Update project docs"      badgeLabel="done"      badgeStyle={{ background: '#E1F5EE', color: '#0F6E56' }} />
                <TaskItem      text="Deploy staging build"     badgeLabel="pending"   badgeStyle={{ background: '#FAEEDA', color: '#854F0B' }} />
                <TaskItem      text="Sync with design team"    badgeLabel="scheduled" badgeStyle={{ background: '#E6F1FB', color: '#185FA5' }} />
              </div>

              {/* Quick links */}
              <div style={{ background: '#fff', borderRadius: 12, border: '0.5px solid rgba(0,0,0,0.08)', padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#1a1a1a', marginBottom: 4 }}>Quick links</div>
                <QuickLink bg="#E1F5EE" strokeColor="#0F6E56" label="New project"        svgPath={<path d="M7 2v10M2 7h10"/>} />
                <QuickLink bg="#E6F1FB" strokeColor="#185FA5" label="Invite team member" svgPath={<><rect x="2" y="2" width="10" height="10" rx="2"/><path d="M5 7h4M7 5v4"/></>} />
                <QuickLink bg="#FAEEDA" strokeColor="#854F0B" label="View reports"        svgPath={<><circle cx="7" cy="7" r="5"/><path d="M7 4v3l2 2"/></>} />
                <QuickLink bg="#F1EFE8" strokeColor="#5F5E5A" label="Account settings"    svgPath={<><circle cx="7" cy="7" r="5"/><path d="M7 5v2M7 9v.5"/></>} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}