import { useState } from 'react';

const INITIAL_STUDENTS = [
  { id: 1, name: 'Arjun Nair', course: 'Full Stack Python & Django', status: 'Active' },
  { id: 2, name: 'Meera Krishnan', course: 'React Frontend Engineering', status: 'Completed' },
];

const INITIAL_APPOINTMENTS = [
  { id: 101, patient: 'Demo Patient A', doctor: 'Dr. R. Menon (Cardiology)', slot: '10:30 AM', status: 'Confirmed' },
  { id: 102, patient: 'Demo Patient B', doctor: 'Dr. S. Devi (General)', slot: '11:45 AM', status: 'Pending' },
];

export default function InteractiveDemos() {
  const [demoTab, setDemoTab] = useState('hospital');
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [studentName, setStudentName] = useState('');
  const [studentCourse, setStudentCourse] = useState('Python & Django');

  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [patientName, setPatientName] = useState('');
  const [doctorName, setDoctorName] = useState('Dr. R. Menon (Cardiology)');

  const addStudent = (e) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    setStudents((prev) => [...prev, { id: Date.now(), name: studentName.trim(), course: studentCourse, status: 'Active' }]);
    setStudentName('');
  };

  const addAppointment = (e) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    setAppointments((prev) => [
      ...prev,
      { id: Date.now(), patient: patientName.trim(), doctor: doctorName, slot: '02:15 PM', status: 'Pending' },
    ]);
    setPatientName('');
  };

  return (
    <div className="dev-demos">
      <div className="project-estimator__notice">
        <i className="fa-solid fa-flask" aria-hidden="true" />
        <span>
          <strong>Simulated Interactive Demonstrations:</strong> Data below runs locally in browser state to demonstrate CRUD workflows. For live deployed apps, see the Projects section.
        </span>
      </div>

      <div className="dev-lab__tabs" style={{ marginBottom: '1.6rem' }}>
        <button
          type="button"
          className={`timeline-filter-btn${demoTab === 'hospital' ? ' is-active' : ''}`}
          onClick={() => setDemoTab('hospital')}
        >
          Hospital Appointment Workflow (Simulated)
        </button>
        <button
          type="button"
          className={`timeline-filter-btn${demoTab === 'student' ? ' is-active' : ''}`}
          onClick={() => setDemoTab('student')}
        >
          Student Portal CRUD (Simulated)
        </button>
      </div>

      {demoTab === 'hospital' ? (
        <div className="dev-demo-card">
          <form className="dev-demo-form" onSubmit={addAppointment}>
            <input
              type="text"
              placeholder="Patient name (demo)..."
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
            />
            <select value={doctorName} onChange={(e) => setDoctorName(e.target.value)}>
              <option>Dr. R. Menon (Cardiology)</option>
              <option>Dr. S. Devi (General)</option>
              <option>Dr. K. Varma (Orthopedics)</option>
            </select>
            <button type="submit" className="btn liquid-btn">Book Demo Slot</button>
          </form>
          <div className="dev-demo-table-wrap">
            <table className="dev-demo-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Slot</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.patient}</td>
                    <td>{a.doctor}</td>
                    <td>{a.slot}</td>
                    <td>{a.status}</td>
                    <td>
                      <button
                        type="button"
                        className="timeline-filter-btn"
                        onClick={() => setAppointments((prev) => prev.map((x) => x.id === a.id ? { ...x, status: x.status === 'Confirmed' ? 'Pending' : 'Confirmed' } : x))}
                      >
                        Toggle Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="dev-demo-card">
          <form className="dev-demo-form" onSubmit={addStudent}>
            <input
              type="text"
              placeholder="Student name (demo)..."
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
            <select value={studentCourse} onChange={(e) => setStudentCourse(e.target.value)}>
              <option>Python &amp; Django</option>
              <option>React Frontend</option>
              <option>Full Stack Web</option>
            </select>
            <button type="submit" className="btn liquid-btn">Enroll Demo Student</button>
          </form>
          <div className="dev-demo-table-wrap">
            <table className="dev-demo-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.course}</td>
                    <td>{s.status}</td>
                    <td>
                      <button
                        type="button"
                        className="timeline-filter-btn"
                        onClick={() => setStudents((prev) => prev.filter((x) => x.id !== s.id))}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
