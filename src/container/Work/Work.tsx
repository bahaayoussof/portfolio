import { useState } from "react";
import { motion } from "framer-motion";
import {
  IconArrowUpRight,
  IconBrandGithub,
  IconSparkles,
  IconCpu,
} from "@tabler/icons-react";
import { flagshipProject, studioProjects } from "../../data";

import "./Work.scss";

const getMockupLabel = () => {
  if (flagshipProject.projectLink) {
    try {
      return new URL(flagshipProject.projectLink).hostname;
    } catch {
      return flagshipProject.projectLink;
    }
  }
  return flagshipProject.title;
};

const Work = () => {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <section className="studio-work-section" id="work">
      <div className="work-container">
        {/* Section Header */}
        <div className="work-header">
          <div className="work-badge">
            <span>FEATURED PRODUCT SHOWCASE</span>
          </div>
          <h2 className="work-title">Crafted Digital Products & Web Platforms</h2>
          <p className="work-subtitle">
            Full-stack and frontend web applications built with React, Next.js,
            TypeScript, and Node.js — from AI-powered SaaS tools to real-time
            collaboration.
          </p>
        </div>

        {/* 1. Large Flagship Project Showcase */}
        <motion.div
          className="flagship-card"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flagship-badge">
            <IconSparkles size={14} />
            <span>FLAGSHIP PROJECT</span>
          </div>

          {/* Full-width identity header */}
          <div className="flagship-header">
            <span className="flagship-category">{flagshipProject.category}</span>
            <h3 className="flagship-title">{flagshipProject.title}</h3>
            <p className="flagship-desc">{flagshipProject.description}</p>
          </div>

          <div className="flagship-main">
            {/* Left: Product Info */}
            <div className="flagship-info">
              {/* Sub-nav Tabs */}
              <div className="flagship-tabs">
                <button
                  className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
                  onClick={() => setActiveTab("overview")}
                  aria-pressed={activeTab === "overview"}
                >
                  Overview
                </button>
                <button
                  className={`tab-btn ${activeTab === "architecture" ? "active" : ""}`}
                  onClick={() => setActiveTab("architecture")}
                  aria-pressed={activeTab === "architecture"}
                >
                  Architecture
                </button>
              </div>

              <div className="flagship-tab-content">
                {/* Both panels rendered (crawlable); inactive one uses `hidden`. */}
                <p className="tab-text" hidden={activeTab !== "overview"}>
                  <strong>Impact:</strong> {flagshipProject.impact}
                </p>
                <p className="tab-text" hidden={activeTab !== "architecture"}>
                  <strong>Architecture:</strong> {flagshipProject.architecture}
                </p>
              </div>

              {/* Impact Metrics Row */}
              <div className="flagship-metrics">
                {flagshipProject.metrics.map((m) => (
                  <div key={m.label} className="metric-box">
                    <span className="box-value">{m.value}</span>
                    <span className="box-label">{m.label}</span>
                  </div>
                ))}
              </div>

              {/* Tech Stack Badges */}
              <div className="flagship-tech-list">
                {flagshipProject.techStack.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flagship-actions">
                {flagshipProject.projectLink && (
                  <a
                    href={flagshipProject.projectLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-live-demo"
                  >
                    <span>View Demo</span>
                    <IconArrowUpRight size={16} />
                  </a>
                )}
                <a
                  href={flagshipProject.codeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-code-link"
                >
                  <IconBrandGithub size={18} />
                  <span>Repository</span>
                </a>
              </div>
            </div>

            {/* Right: Immersive Screenshot */}
            <div className="flagship-preview">
              <div className="browser-mockup-header">
                <div className="mockup-dots">
                  <span className="dot red" />
                  <span className="dot yellow" />
                  <span className="dot green" />
                </div>
                <span className="mockup-url">{getMockupLabel()}</span>
              </div>
              <div className="mockup-image-wrap">
                <img
                  src={flagshipProject.imageUrl}
                  alt={`${flagshipProject.title} dashboard screenshot`}
                  loading="lazy"
                  decoding="async"
                  width={flagshipProject.imageWidth}
                  height={flagshipProject.imageHeight}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* 2. Secondary Curated Studio Projects */}
        <div className="studio-projects-grid">
          {studioProjects.map((project, index) => (
            <motion.div
              key={project.id}
              className="studio-project-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="project-image-container">
                <img
                  src={project.imageUrl}
                  alt={`${project.title} app screenshot`}
                  loading="lazy"
                  decoding="async"
                  width={project.imageWidth}
                  height={project.imageHeight}
                />
                <div className="project-overlay">
                  <div className="overlay-actions">
                    {project.projectLink && (
                      <a
                        href={project.projectLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="overlay-btn"
                        aria-label={`Live: ${project.title}`}
                      >
                        Live
                        <IconArrowUpRight size={18} />
                      </a>
                    )}
                    <a
                      href={project.codeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="overlay-btn"
                      aria-label={`Repo: ${project.title}`}
                    >
                      <IconBrandGithub size={18} />
                      Repo
                    </a>
                  </div>
                </div>
              </div>

              <div className="project-content">
                <div className="project-top">
                  <span className="project-cat">{project.category}</span>
                  <h3 className="project-title">{project.title}</h3>
                </div>
                <p className="project-desc">{project.description}</p>
                <div className="project-highlight">
                  <IconCpu size={16} />
                  <span>{project.highlight}</span>
                </div>
                <div className="project-tags">
                  {project.tags.map((tag) => (
                    <span key={tag} className="project-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Work;
