import { useState } from 'react';

const ARCHITECTURES = {
  hospital: {
    title: 'Hospital Management SaaS (Verified Role & Module Flow)',
    note: 'Derived from verified portfolio project features: Super Admin, Hospital Admin, Doctor, Patient, and Receptionist CRUD + online consultations.',
    nodes: [
      {
        id: 'frontend',
        label: 'Web Interface',
        layer: 'Presentation',
        purpose: 'Responsive browser interface for patients, doctors, and hospital staff.',
        responsibilities: ['Hospital & doctor discovery', 'Online consultation booking', 'Role-specific dashboards'],
        connectedTo: ['auth', 'backend'],
        dataFlow: 'Sends user requests and receives rendered views / REST responses.',
      },
      {
        id: 'auth',
        label: 'Role-Based Access',
        layer: 'Security',
        purpose: 'Separates permissions across the 5 verified user roles.',
        responsibilities: ['Super Admin', 'Hospital Admin', 'Doctor', 'Patient', 'Receptionist'],
        connectedTo: ['backend'],
        dataFlow: 'Validates session/role before allowing CRUD operations.',
      },
      {
        id: 'backend',
        label: 'Python / Django Core',
        layer: 'Application',
        purpose: 'Server-side business logic, SaaS routing, and REST API endpoints.',
        responsibilities: ['CRUD operations across 5 roles', 'Online consultation workflows', 'Hospital & doctor directory logic'],
        connectedTo: ['database'],
        dataFlow: 'Processes validated requests and persists records.',
      },
      {
        id: 'database',
        label: 'Relational Database',
        layer: 'Persistence',
        purpose: 'Stores hospital, doctor, patient, receptionist, and consultation records.',
        responsibilities: ['User & role records', 'Hospital & doctor listings', 'Consultation & appointment records'],
        connectedTo: ['backend'],
        dataFlow: 'Returns structured query results to Django ORM.',
      },
    ],
  },
  iot: {
    title: 'Realtime IoT LPG Leak Detection & Monitoring Framework',
    note: 'Derived from verified resume project: Python, Django, Django REST Framework, HTML5/CSS3/JS/Bootstrap, SQLite.',
    nodes: [
      {
        id: 'sensors',
        label: 'IoT Gas & Weight Sensors',
        layer: 'Hardware Edge',
        purpose: 'Monitors LPG leak concentration and cylinder level in real time.',
        responsibilities: ['Gas leak detection', 'Cylinder level reading', 'Safety mechanism trigger'],
        connectedTo: ['drf'],
        dataFlow: 'Streams telemetry payloads to Django REST Framework.',
      },
      {
        id: 'drf',
        label: 'Django & DRF API',
        layer: 'Backend',
        purpose: 'Ingests sensor telemetry, authenticates users, and triggers alerts.',
        responsibilities: ['REST API ingestion', 'Automated email alerts', 'Automatic gas booking notifications'],
        connectedTo: ['sqlite', 'dashboard'],
        dataFlow: 'Persists readings in SQLite and pushes alerts.',
      },
      {
        id: 'sqlite',
        label: 'SQLite Database',
        layer: 'Persistence',
        purpose: 'Lightweight relational storage for sensor logs, users, and alert history.',
        responsibilities: ['User authentication records', 'Telemetry logs', 'Booking & alert logs'],
        connectedTo: ['drf'],
        dataFlow: 'Queried by Django views and admin dashboard.',
      },
      {
        id: 'dashboard',
        label: 'Admin & User Dashboard',
        layer: 'Frontend',
        purpose: 'Live remote monitoring UI built with HTML5, CSS3, JavaScript, and Bootstrap.',
        responsibilities: ['Live cylinder level view', 'Remote safety status', 'Admin management'],
        connectedTo: ['drf'],
        dataFlow: 'Polls/fetches status from DRF endpoints.',
      },
    ],
  },
};

export default function ArchitectureVisualizer() {
  const [systemKey, setSystemKey] = useState('hospital');
  const system = ARCHITECTURES[systemKey];
  const [selectedId, setSelectedId] = useState(system.nodes[0].id);

  const activeNode = system.nodes.find((n) => n.id === selectedId) || system.nodes[0];

  return (
    <div className="dev-arch">
      <div className="dev-lab__tabs" style={{ marginBottom: '1.4rem' }}>
        <button
          type="button"
          className={`timeline-filter-btn${systemKey === 'hospital' ? ' is-active' : ''}`}
          onClick={() => {
            setSystemKey('hospital');
            setSelectedId(ARCHITECTURES.hospital.nodes[0].id);
          }}
        >
          Hospital Management SaaS
        </button>
        <button
          type="button"
          className={`timeline-filter-btn${systemKey === 'iot' ? ' is-active' : ''}`}
          onClick={() => {
            setSystemKey('iot');
            setSelectedId(ARCHITECTURES.iot.nodes[0].id);
          }}
        >
          IoT LPG Monitoring Framework
        </button>
      </div>

      <p className="dev-arch__note">{system.note}</p>

      <div className="dev-hub__split">
        <div className="dev-arch__diagram">
          {system.nodes.map((node, idx) => (
            <div key={node.id} className="dev-arch__step">
              <button
                type="button"
                className={`dev-arch__node${activeNode.id === node.id ? ' is-active' : ''}`}
                onClick={() => setSelectedId(node.id)}
              >
                <span className="dev-arch__layer">{node.layer}</span>
                <strong>{node.label}</strong>
              </button>
              {idx < system.nodes.length - 1 && (
                <span className="dev-arch__arrow" aria-hidden="true">
                  <i className="fa-solid fa-arrow-down" />
                </span>
              )}
            </div>
          ))}
        </div>

        <aside className="dev-arch__inspector">
          <span className="skill-tree__eyebrow">{activeNode.layer.toUpperCase()} COMPONENT</span>
          <h4>{activeNode.label}</h4>
          <p>{activeNode.purpose}</p>
          <h5>Responsibilities</h5>
          <ul>
            {activeNode.responsibilities.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <h5>Data Flow</h5>
          <p>{activeNode.dataFlow}</p>
        </aside>
      </div>
    </div>
  );
}
