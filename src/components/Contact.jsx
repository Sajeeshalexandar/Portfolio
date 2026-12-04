import { lazy, Suspense, useRef, useState } from 'react';
import { TiltCard, MagneticWrap } from './ui/Interactive3D';
import { portfolioKnowledge } from '../data/portfolioKnowledge';

const ProjectEstimator = lazy(() => import('./ProjectEstimator'));

export default function Contact() {
  const [activeTab, setActiveTab] = useState('inquiry');
  const [form, setForm] = useState({
    fullname: '',
    email: '',
    phone: '',
    company: '',
    projectType: 'Full Stack Web Application',
    timeline: '',
    budget: '',
    subject: '',
    message: '',
    website: '', // honeypot
  });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);
  const submitRef = useRef(null);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const showStatus = (type, html) => setStatus({ type, html });

  const handleUseEstimate = (estimateText) => {
    setForm((prev) => ({
      ...prev,
      subject: prev.subject || 'Project Quotation Request',
      message: prev.message ? `${prev.message}\n\n${estimateText}` : estimateText,
    }));
    setActiveTab('inquiry');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.website) return; // silent honeypot drop

    const { fullname, email, message } = form;
    if (!fullname.trim() || !email.trim() || !message.trim()) {
      showStatus('error', '<i class="fa-solid fa-circle-exclamation"></i> Please fill in your name, email, and message.');
      return;
    }

    const enrichedSubject = form.subject.trim()
      || (activeTab === 'meeting' ? `Meeting Request (${form.projectType})` : `Portfolio Inquiry (${form.projectType})`);

    const metaLines = [
      form.company ? `Company: ${form.company}` : '',
      `Inquiry Type: ${activeTab === 'meeting' ? 'Meeting Request' : form.projectType}`,
      form.timeline ? `Expected Timeline / Preferred Window: ${form.timeline}` : '',
      form.budget ? `Budget Range: ${form.budget}` : '',
    ].filter(Boolean);

    const composedMessage = metaLines.length
      ? `${metaLines.join('\n')}\n\n${message.trim()}`
      : message.trim();

    setSending(true);
    showStatus('loading', '<i class="fa-solid fa-spinner fa-spin"></i> Sending your message...');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          fullname: form.fullname,
          email: form.email,
          phone: form.phone,
          subject: enrichedSubject,
          message: composedMessage,
        }),
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data && data.success) {
        showStatus('success', '<i class="fa-solid fa-circle-check"></i> ' +
          (data.message || 'Message sent! A confirmation email has been sent to your inbox.'));
        setForm({
          fullname: '',
          email: '',
          phone: '',
          company: '',
          projectType: 'Full Stack Web Application',
          timeline: '',
          budget: '',
          subject: '',
          message: '',
          website: '',
        });
      } else {
        throw new Error((data && data.message) ? data.message : `Error ${response.status}`);
      }
    } catch (err) {
      showStatus('error', '<i class="fa-solid fa-triangle-exclamation"></i> ' +
        (err.message || `Something went wrong. Please email ${portfolioKnowledge.contact.email} directly.`));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="contact" id="contact1">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_08 // SIGNAL, ESTIMATOR &amp; MEETING</span>
        </div>
        <h2 className="heading">Contact <span>Me</span></h2>
        <p className="section-subtitle">
          Send a project inquiry, estimate technical scope, or request a meeting via email or WhatsApp.
        </p>
      </div>

      <div className="contact-tabs" role="tablist" aria-label="Contact options">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inquiry'}
          className={`timeline-filter-btn${activeTab === 'inquiry' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('inquiry')}
        >
          <i className="fa-solid fa-paper-plane" aria-hidden="true" /> Smart Project Inquiry
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'estimator'}
          className={`timeline-filter-btn${activeTab === 'estimator' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('estimator')}
        >
          <i className="fa-solid fa-calculator" aria-hidden="true" /> Scope Estimator
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'meeting'}
          className={`timeline-filter-btn${activeTab === 'meeting' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('meeting')}
        >
          <i className="fa-solid fa-calendar-check" aria-hidden="true" /> Request Meeting
        </button>
      </div>

      <TiltCard className="contact-glass-panel glass-panel-3d" maxTilt={2}>
        {activeTab === 'estimator' ? (
          <Suspense fallback={<div className="github-panel__loading">Loading Scope Estimator…</div>}>
            <ProjectEstimator onUseEstimate={handleUseEstimate} />
          </Suspense>
        ) : (
          <form id="contactForm" onSubmit={handleSubmit}>
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              className="contact-honeypot"
              aria-hidden="true"
            />
            <div className="input-box">
              <input
                type="text"
                id="fullname"
                name="fullname"
                placeholder="Full Name *"
                required
                value={form.fullname}
                onChange={handleChange}
              />
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Email Address *"
                required
                value={form.email}
                onChange={handleChange}
              />
              <input
                type="tel"
                id="phone"
                name="phone"
                placeholder="Phone Number"
                pattern="[0-9+\-\s]{7,15}"
                value={form.phone}
                onChange={handleChange}
              />
              <input
                type="text"
                id="company"
                name="company"
                placeholder="Company / Organization (Optional)"
                value={form.company}
                onChange={handleChange}
              />
              <select
                id="projectType"
                name="projectType"
                value={form.projectType}
                onChange={handleChange}
                aria-label="Project Type"
              >
                <option value="Full Stack Web Application">Full Stack Web Application</option>
                <option value="Frontend / React Website">Frontend / React Website</option>
                <option value="Django Backend / REST API">Django Backend / REST API</option>
                <option value="UI & UX Design">UI &amp; UX Design</option>
                <option value="Hiring / Job Opportunity">Hiring / Job Opportunity</option>
              </select>
              <input
                type="text"
                id="timeline"
                name="timeline"
                placeholder={activeTab === 'meeting' ? 'Preferred Day & Timezone (e.g. Weekdays IST)' : 'Expected Timeline (Optional)'}
                value={form.timeline}
                onChange={handleChange}
              />
              {activeTab === 'inquiry' && (
                <input
                  type="text"
                  id="budget"
                  name="budget"
                  placeholder="Budget Range (Optional)"
                  value={form.budget}
                  onChange={handleChange}
                />
              )}
              <input
                type="text"
                id="subject"
                name="subject"
                placeholder={activeTab === 'meeting' ? 'Meeting Topic' : 'Subject'}
                value={form.subject}
                onChange={handleChange}
              />
            </div>
            <div className="input-group-2">
              <textarea
                id="message"
                name="message"
                placeholder={
                  activeTab === 'meeting'
                    ? 'Share what you would like to discuss during the call or meeting...'
                    : 'Describe your project, required features, or opportunity...'
                }
                cols={30}
                rows={9}
                required
                value={form.message}
                onChange={handleChange}
              />
              <div className="contact-submit-row">
                <MagneticWrap strength={0.18} style={{ width: '100%' }}>
                  <input
                    type="submit"
                    id="submitBtn"
                    value={sending ? 'Sending...' : activeTab === 'meeting' ? 'Send Meeting Request' : 'Send Message'}
                    className="btn liquid-btn"
                    disabled={sending}
                    ref={submitRef}
                  />
                </MagneticWrap>
                <a
                  href={portfolioKnowledge.contact.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost liquid-btn"
                >
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" /> WhatsApp Direct
                </a>
              </div>
              {status && (
                <div
                  id="formStatus"
                  className={`form-status ${status.type}`}
                  role="status"
                  dangerouslySetInnerHTML={{ __html: status.html }}
                />
              )}
              {status?.type === 'success' && (
                <div className="contact-thanks-cat" role="img" aria-label="A cat says thanks for your message">
                  <span className="contact-thanks-cat__face">🐱</span>
                  <span className="contact-thanks-cat__speech">Thanks for the message!</span>
                </div>
              )}
            </div>
          </form>
        )}
      </TiltCard>
    </section>
  );
}
