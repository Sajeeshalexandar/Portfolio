import { useMemo, useState } from 'react';
import { portfolioKnowledge, projects, resumeFacts } from '../data/portfolioKnowledge';

const COMMON_TECH_KEYWORDS = [
  'python', 'django', 'django rest framework', 'drf', 'rest api', 'api', 'react',
  'javascript', 'typescript', 'html', 'html5', 'css', 'css3', 'bootstrap', 'jquery',
  'ajax', 'sql', 'sqlite', 'mysql', 'postgresql', 'mongodb', 'git', 'github', 'docker',
  'kubernetes', 'aws', 'azure', 'vercel', 'netlify', 'java', 'c', 'c++', 'node.js',
  'express', 'next.js', 'tailwind', 'figma', 'photoshop', 'iot', 'ai', 'generative ai',
  'uipath', 'graphql', 'redis', 'linux', 'ci/cd',
];

const SAMPLE_JD = `We are looking for a Junior Full Stack Developer with hands-on experience in Python, Django, REST APIs, React, JavaScript, HTML5, CSS3, SQL, and Git. Familiarity with responsive design, Docker, and PostgreSQL is a plus.`;

export default function ResumeAnalyzer() {
  const [jobDesc, setJobDesc] = useState('');
  const [uploadedResumeText, setUploadedResumeText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [fileError, setFileError] = useState('');

  const verifiedSkills = useMemo(() => {
    const all = [
      ...resumeFacts.skills,
      ...portfolioKnowledge.skills.languages,
      ...portfolioKnowledge.skills.frontend,
      ...portfolioKnowledge.skills.backend,
      ...portfolioKnowledge.skills.databases,
      ...portfolioKnowledge.skills.tools,
      ...portfolioKnowledge.publicProfiles.githubExtraSkills,
    ];
    return Array.from(new Set(all));
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setFileError('');
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFileError('Please choose a text or markdown file under 2 MB.');
      return;
    }
    if (!/\.(txt|md|json)$/i.test(file.name)) {
      setFileError('Browser-local analysis supports .txt, .md, or .json resume text. The verified portfolio resume is already loaded automatically.');
      return;
    }
    try {
      const text = await file.text();
      setUploadedResumeText(text);
      setUploadedFileName(file.name);
    } catch {
      setFileError('Could not read the selected file locally.');
    }
  };

  const analysis = useMemo(() => {
    const jd = jobDesc.trim().toLowerCase();
    if (!jd) return null;

    const resumeCorpus = `${verifiedSkills.join(' ')} ${uploadedResumeText}`.toLowerCase();
    const detectedJdKeywords = COMMON_TECH_KEYWORDS.filter((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(jd);
    });

    const matchedSkills = [];
    const missingSkills = [];

    detectedJdKeywords.forEach((kw) => {
      const inPortfolio = verifiedSkills.some((s) => s.toLowerCase().includes(kw) || kw.includes(s.toLowerCase()));
      const inUploaded = uploadedResumeText && resumeCorpus.includes(kw);
      if (inPortfolio || inUploaded) {
        matchedSkills.push(kw);
      } else {
        missingSkills.push(kw);
      }
    });

    const relevantProjects = projects.filter((p) => {
      const text = `${p.title} ${p.desc} ${p.tags.join(' ')} ${p.features.join(' ')}`.toLowerCase();
      return matchedSkills.some((kw) => text.includes(kw));
    });

    const relevantExperience = [
      ...resumeFacts.resumeProjects.map((rp) => `${rp.name} (${rp.role}, ${rp.duration})`),
      ...resumeFacts.training.map((t) => `${t.title} — ${t.organization} (${t.date})`),
      ...resumeFacts.credentials,
    ].filter((entry) => matchedSkills.some((kw) => entry.toLowerCase().includes(kw)));

    return {
      detectedCount: detectedJdKeywords.length,
      matchedSkills,
      missingSkills,
      relevantProjects,
      relevantExperience,
    };
  }, [jobDesc, uploadedResumeText, verifiedSkills]);

  return (
    <div className="resume-analyzer glass-panel-3d" role="region" aria-label="AI Resume Analyzer">
      <div className="resume-analyzer__header">
        <div>
          <span className="resume__eyebrow">LOCAL_ANALYSIS // ZERO DATA UPLOAD</span>
          <h3>Job Description &amp; Resume Match Analyzer</h3>
          <p>
            Paste a job description to compare it locally against Sajeesh&apos;s verified skills, projects, and training.
            Nothing is uploaded or stored.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--ghost liquid-btn"
          onClick={() => setJobDesc(SAMPLE_JD)}
        >
          Load Sample JD
        </button>
      </div>

      <div className="resume-analyzer__inputs">
        <label htmlFor="jd-textarea" className="resume-analyzer__label">
          Job Description
        </label>
        <textarea
          id="jd-textarea"
          rows={5}
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          placeholder="Paste a job description here (e.g., required skills, frameworks, responsibilities)..."
        />

        <div className="resume-analyzer__file-row">
          <label className="resume-analyzer__file-btn">
            <i className="fa-solid fa-file-arrow-up" aria-hidden="true" />
            <span>{uploadedFileName ? `Loaded: ${uploadedFileName}` : 'Optional: Load local .txt / .md resume'}</span>
            <input type="file" accept=".txt,.md,.json" onChange={handleFileChange} />
          </label>
          {uploadedResumeText && (
            <button
              type="button"
              className="resume-analyzer__clear-file"
              onClick={() => {
                setUploadedResumeText('');
                setUploadedFileName('');
              }}
            >
              Clear file
            </button>
          )}
        </div>
        {fileError && <p className="resume-analyzer__error" role="alert">{fileError}</p>}
      </div>

      {analysis && (
        <div className="resume-analyzer__results" aria-live="polite">
          <div className="resume-analyzer__grid">
            <div className="resume-analyzer__card">
              <h4><i className="fa-solid fa-circle-check" aria-hidden="true" /> Matching Verified Skills ({analysis.matchedSkills.length})</h4>
              {analysis.matchedSkills.length ? (
                <div className="project-tags">
                  {analysis.matchedSkills.map((s) => <span key={s}>{s}</span>)}
                </div>
              ) : (
                <p className="resume-analyzer__muted">No matching technical keywords detected in the pasted text.</p>
              )}
            </div>

            <div className="resume-analyzer__card">
              <h4><i className="fa-solid fa-circle-info" aria-hidden="true" /> Unverified / Not Listed in Portfolio ({analysis.missingSkills.length})</h4>
              {analysis.missingSkills.length ? (
                <div className="project-tags project-tags--muted">
                  {analysis.missingSkills.map((s) => <span key={s}>{s}</span>)}
                </div>
              ) : (
                <p className="resume-analyzer__muted">All detected keywords in this job description match verified portfolio skills.</p>
              )}
            </div>
          </div>

          <div className="resume-analyzer__grid">
            <div className="resume-analyzer__card">
              <h4>Relevant Projects ({analysis.relevantProjects.length})</h4>
              {analysis.relevantProjects.length ? (
                <ul className="resume-analyzer__list">
                  {analysis.relevantProjects.map((p) => (
                    <li key={p.title}>
                      <strong>{p.title}</strong> — {p.tags.join(', ')}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="resume-analyzer__muted">No specific project matched those keywords.</p>
              )}
            </div>

            <div className="resume-analyzer__card">
              <h4>Relevant Experience, Training &amp; Credentials</h4>
              {analysis.relevantExperience.length ? (
                <ul className="resume-analyzer__list">
                  {analysis.relevantExperience.map((item) => <li key={item}>{item}</li>)}
                </ul>
              ) : (
                <p className="resume-analyzer__muted">Education: {resumeFacts.degree} ({resumeFacts.period}, CGPA {resumeFacts.cgpa}) at {resumeFacts.institution}.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
