import { useState } from 'react';

const ENTITIES = [
  {
    id: 'Hospital',
    pk: 'id (PK)',
    fields: ['name', 'location', 'admin_id (FK -> User)'],
    relations: ['1:N with Doctor', '1:N with Receptionist', '1:N with Consultation'],
    description: 'Tenant/organization record for hospitals listed on the platform.',
  },
  {
    id: 'UserRole',
    pk: 'id (PK)',
    fields: ['username', 'email', 'role (SuperAdmin | HospitalAdmin | Doctor | Patient | Receptionist)'],
    relations: ['1:1 with Doctor / Patient / Receptionist profile'],
    description: 'Verified 5-role access model supporting Super Admin, Hospital Admin, Doctor, Patient, and Receptionist.',
  },
  {
    id: 'Doctor',
    pk: 'id (PK)',
    fields: ['user_id (FK -> UserRole)', 'hospital_id (FK -> Hospital)', 'specialization'],
    relations: ['N:1 with Hospital', '1:N with Consultation'],
    description: 'Doctor profile linked to a hospital and online patient consultations.',
  },
  {
    id: 'Patient',
    pk: 'id (PK)',
    fields: ['user_id (FK -> UserRole)', 'contact_info'],
    relations: ['1:N with Consultation'],
    description: 'Patient profile used to find doctors/hospitals and attend online consultations.',
  },
  {
    id: 'Consultation',
    pk: 'id (PK)',
    fields: ['doctor_id (FK -> Doctor)', 'patient_id (FK -> Patient)', 'hospital_id (FK -> Hospital)', 'status'],
    relations: ['M:N bridge between Doctor and Patient', 'N:1 with Hospital'],
    description: 'Represents online doctor-patient consultation sessions.',
  },
];

export default function DatabaseExplorer() {
  const [selectedId, setSelectedId] = useState(ENTITIES[0].id);
  const [zoom, setZoom] = useState(1);

  const active = ENTITIES.find((e) => e.id === selectedId) || ENTITIES[0];

  return (
    <div className="dev-er">
      <div className="dev-er__header">
        <p className="dev-arch__note">
          Conceptual ER model derived from verified Hospital Management SaaS roles and features (exact internal Django field names reside in the private/deployed repo).
        </p>
        <div className="dev-er__zoom">
          <button type="button" className="timeline-filter-btn" onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}>
            -
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button type="button" className="timeline-filter-btn" onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(1)))}>
            +
          </button>
        </div>
      </div>

      <div className="dev-er__canvas" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
        {ENTITIES.map((entity) => (
          <button
            key={entity.id}
            type="button"
            className={`dev-er__table${active.id === entity.id ? ' is-active' : ''}`}
            onClick={() => setSelectedId(entity.id)}
          >
            <div className="dev-er__table-head">
              <strong>{entity.id}</strong>
              <span>{entity.pk}</span>
            </div>
            <ul>
              {entity.fields.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </button>
        ))}
      </div>

      <div className="dev-arch__inspector" style={{ marginTop: '1.6rem' }}>
        <span className="skill-tree__eyebrow">ENTITY // {active.id.toUpperCase()}</span>
        <h4>{active.id}</h4>
        <p>{active.description}</p>
        <h5>Relationships</h5>
        <ul>
          {active.relations.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>
    </div>
  );
}
