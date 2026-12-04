import { lazy, Suspense, useState } from 'react';
import { MagneticWrap } from './ui/Interactive3D';
import { resumeFacts } from '../data/portfolioKnowledge';

const ResumeAnalyzer = lazy(() => import('./ResumeAnalyzer'));
const resumeUrl = '/Sajeesh_Alexandar_Resume.pdf';

export default function Resume() {
  const [activeTab, setActiveTab] = useState('preview');

  return (
    <section className="resume" id="resume1" aria-labelledby="resume-heading">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_07 // PROFILE ARCHIVE &amp; ANALYZER</span>
        </div>
        <h2 className="heading" id="resume-heading">Resume <span>Archive</span></h2>
        <p className="resume__lead">
          Explore my experience, education, and technical focus in the full resume below, or compare a job description locally.
        </p>
        <div className="resume__actions">
          <MagneticWrap strength={0.2}>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn liquid-btn"
            >
              <i className="fa-solid fa-eye" aria-hidden="true" />
              View Resume
            </a>
          </MagneticWrap>
          <MagneticWrap strength={0.2}>
            <a
              href={resumeUrl}
              download="Sajeesh_Alexandar_Resume.pdf"
              className="btn btn--ghost liquid-btn"
            >
              <i className="fa-solid fa-download" aria-hidden="true" />
              Download PDF
            </a>
          </MagneticWrap>
          <MagneticWrap strength={0.2}>
            <button
              type="button"
              className={`btn btn--ghost liquid-btn${activeTab === 'analyzer' ? ' is-active-tab' : ''}`}
              onClick={() => setActiveTab((prev) => (prev === 'analyzer' ? 'preview' : 'analyzer'))}
            >
              <i className="fa-solid fa-magnifying-glass-chart" aria-hidden="true" />
              {activeTab === 'analyzer' ? 'Back to Resume PDF' : 'AI Resume Analyzer'}
            </button>
          </MagneticWrap>
        </div>
      </div>

      {activeTab === 'analyzer' ? (
        <Suspense fallback={<div className="github-panel__loading">Loading Resume Analyzer…</div>}>
          <ResumeAnalyzer />
        </Suspense>
      ) : (
      <div className="resume__layout">
        <article className="resume__overview glass-panel-3d">
          <div className="resume__intro">
            <span className="resume__eyebrow">DEVELOPER SNAPSHOT</span>
            <h3>Full-stack thinking. Practical execution.</h3>
            <p>
              Computer Science and Engineering student focused on building web applications
              and IoT-integrated systems with Python, Django, React, and JavaScript.
            </p>
          </div>

          <div className="resume__stats" aria-label="Education highlights">
            <div className="resume__stat">
              <span>DEGREE</span>
              <strong>{resumeFacts.degree}</strong>
              <small>{resumeFacts.period}</small>
            </div>
            <div className="resume__stat">
              <span>CGPA</span>
              <strong>{resumeFacts.cgpa}</strong>
              <small>{resumeFacts.institution}</small>
            </div>
          </div>

          <div className="resume__detail">
            <h4>Recognition</h4>
            <p>{resumeFacts.recognition}</p>
          </div>

          <div className="resume__detail">
            <h4>Core toolkit</h4>
            <ul className="resume__skills" aria-label="Technical skills">
              {resumeFacts.skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </div>

          <div className="resume__detail">
            <h4>Certifications</h4>
            <ul className="resume__credentials">
              {resumeFacts.credentials.map((credential) => <li key={credential}>{credential}</li>)}
            </ul>
          </div>
        </article>

        <div className="resume__document glass-panel-3d">
          <div className="resume__document-bar">
            <span className="resume__eyebrow">DOCUMENT_PREVIEW // PDF</span>
            <span className="resume__document-status">
              <i className="fa-solid fa-file-pdf" aria-hidden="true" />
              Original resume
            </span>
          </div>
          <iframe
            className="resume__frame"
            src={`${resumeUrl}#toolbar=1&navpanes=0&view=FitH`}
            title="Sajeesh Alexandar resume PDF preview"
            loading="lazy"
          >
            <p>
              Your browser cannot display the PDF.
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer"> Open the resume.</a>
            </p>
          </iframe>
        </div>
      </div>
      )}
    </section>
  );
}
