import { motion } from "framer-motion";
import { IconArrowUpRight, IconBrandGithub, IconCpu } from "@tabler/icons-react";
import { studioProjects } from "../../data";
import NuqtaStage from "./NuqtaStage";

import "./Work.scss";

const Work = () => {
  return (
    <section id="work">
      <NuqtaStage />
      <div className="studio-work-section">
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

          {/* Curated Studio Projects */}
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
      </div>
    </section>
  );
};

export default Work;
