import { useState } from 'react';
import { motion } from 'framer-motion';
import { careerTimeline } from '../data/portfolioKnowledge';

const milestoneTypes = ['All', 'Education', 'Training', 'Certification', 'Project Milestone', 'Recognition'];

export default function CareerTimeline() {
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(careerTimeline[careerTimeline.length - 1].id);

  const visibleItems = filter === 'All'
    ? careerTimeline
    : careerTimeline.filter((item) => item.type === filter);

  const activeItem = visibleItems.find((i) => i.id === selectedId) || visibleItems[0] || null;

  return (
    <section className="timeline-section" id="timeline1" aria-labelledby="timeline-heading">
      <div className="section-header-block">
        <div className="section-kicker">
          <span>SEC_04 // VERIFIED JOURNEY</span>
        </div>
        <h2 className="heading" id="timeline-heading">Career &amp; Education <span>Timeline</span></h2>
        <p className="section-subtitle">
          Chronological milestones verified from academic records, training certificates, and project history.
        </p>
      </div>

      <div className="timeline-filters" role="tablist" aria-label="Filter timeline milestones">
        {milestoneTypes.map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={filter === type}
            className={`timeline-filter-btn${filter === type ? ' is-active' : ''}`}
            onClick={() => setFilter(type)}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="timeline-layout">
        <div className="timeline-track" role="list">
          {visibleItems.map((item, idx) => {
            const isSelected = activeItem?.id === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                role="listitem"
                className={`timeline-node glass-panel-3d${isSelected ? ' is-active' : ''}`}
                onClick={() => setSelectedId(item.id)}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
              >
                <span className="timeline-node__dot" aria-hidden="true" />
                <div className="timeline-node__meta">
                  <span className="timeline-node__period">{item.period}</span>
                  <span className="timeline-node__type">{item.type}</span>
                </div>
                <h3>{item.title}</h3>
                <p className="timeline-node__org">{item.organization}</p>
              </motion.button>
            );
          })}
        </div>

        {activeItem && (
          <aside className="timeline-detail glass-panel-3d" aria-live="polite">
            <span className="timeline-detail__eyebrow">
              {activeItem.type.toUpperCase()} // {activeItem.period}
            </span>
            <h3>{activeItem.title}</h3>
            <p className="timeline-detail__org">
              <i className="fa-solid fa-building-columns" aria-hidden="true" />
              {activeItem.organization}
            </p>
            <p className="timeline-detail__summary">{activeItem.summary}</p>
            <ul className="timeline-detail__highlights">
              {activeItem.highlights.map((h) => (
                <li key={h}>
                  <i className="fa-solid fa-check" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="timeline-detail__tags">
              {activeItem.tags.map((t) => <span key={t}>{t}</span>)}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
