import { motion } from "framer-motion";
import { IconCheck, IconFlame, IconTrendingUp } from "@tabler/icons-react";
import type { ClientProject } from "../../types/experience";

interface ProjectNestedCardProps {
  project: ClientProject;
  displayNumber: string;
  /** Collapsed cards stay in the DOM (crawlable) but are hidden and inert. */
  collapsed?: boolean;
}

const ProjectNestedCard = ({
  project,
  displayNumber,
  collapsed = false,
}: ProjectNestedCardProps) => {
  const isCurrent = Boolean(project.isCurrent);

  return (
    <motion.div
      className="project-nested-card"
      initial={false}
      animate={
        collapsed
          ? { opacity: 0, height: 0, transitionEnd: { display: "none" } }
          : { display: "flex", opacity: 1, height: "auto" }
      }
      transition={{ duration: 0.3 }}
      inert={collapsed}
    >
      {/* Project Title & Badge */}
      <div className="project-header">
        <div className="project-title-group">
          <span className="project-index-badge">{displayNumber}</span>
          <div className="project-title-block">
            <h4 className="project-name">{project.projectName}</h4>
            {isCurrent && (
              <span className="current-project-badge">
                <IconFlame size={13} />
                <span>CURRENT PROJECT</span>
              </span>
            )}
          </div>
        </div>
        {project.period && <span className="project-period">{project.period}</span>}
      </div>

      <p className="project-tagline">{project.tagline}</p>

      {/* Grid Breakdown: Built, Challenges, Impact */}
      <div className="chapter-grid">
        <div className="grid-box built-box">
          <div className="box-title">
            <IconCheck size={16} className="icon-built" />
            <span>WHAT WAS BUILT</span>
          </div>
          <p>{project.whatWasBuilt}</p>
        </div>

        <div className="grid-box challenge-box">
          <div className="box-title">
            <IconFlame size={16} className="icon-challenge" />
            <span>ENGINEERING CHALLENGES</span>
          </div>
          <p>{project.engineeringChallenges}</p>
        </div>

        <div className="grid-box impact-box">
          <div className="box-title">
            <IconTrendingUp size={16} className="icon-impact" />
            <span>IMPACT DELIVERED</span>
          </div>
          <p>{project.impact}</p>
        </div>
      </div>

      {/* Tech Stack Pills */}
      <div className="chapter-tech-row">
        <span className="tech-label">STACK:</span>
        <div className="tech-pills">
          {project.techStack.map((tech) => (
            <span key={tech} className="tech-chip">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectNestedCard;
