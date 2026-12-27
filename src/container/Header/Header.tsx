import { useState } from "react";
import {
  IconArrowRight,
  IconTerminal2,
  IconFileText,
  IconCode,
  IconChartBar,
} from "@tabler/icons-react";
import { heroMetrics, featuredTechnologies, socialLinks } from "../../data";

import "./Header.scss";

const Header = () => {
  const [hudTab, setHudTab] = useState<"code" | "metrics">("code");

  return (
    <section className="studio-hero-section" id="home">
      {/* Background Animated Subtle Glow & Mesh Grid */}
      <div className="hero-ambient-glow" />
      <div className="hero-grid-mesh" />

      <div className="studio-hero-container">
        {/* Identity badge doubles as the page's single H1 (name + role) */}
        <h1 className="hero-tag-badge">
          <IconTerminal2 size={16} className="tag-icon" />
          <span>Bahaa Youssof // Frontend Engineer</span>
        </h1>

        {/* Main Powerful Headline */}
        <p className="hero-main-title">
          Building <span className="text-gradient">high-quality interfaces</span> &
          scalable web applications.
        </p>

        {/* Supporting Subheading */}
        <p className="hero-subtitle">
          Frontend Engineer specializing in React, Next.js, TypeScript, and React Native.
          Engineering SaaS and FinTech web applications, legal tech platforms, and
          high-volume POS payment systems.
        </p>

        {/* Action Buttons & Social Links */}
        <div className="hero-actions">
          <a
            href="https://docs.google.com/document/d/1sFB48YhA56EVV90pBLlWGts-1O71cSAvuKz-9I2RZsw/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hero-primary"
          >
            <span>Resume</span>
            <IconFileText size={18} />
          </a>

          <a href="#contact" className="btn-hero-secondary">
            <span>Get in Touch</span>
            <IconArrowRight size={18} />
          </a>

          <div className="hero-social-list">
            {socialLinks.map((social) => {
              const isMail = social.link.startsWith("mailto:");
              return (
                <a
                  key={social.id}
                  href={social.link}
                  target={isMail ? undefined : "_blank"}
                  rel={isMail ? undefined : "noopener noreferrer"}
                  className="hero-social-link"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              );
            })}
          </div>
        </div>

        {/* Interactive Developer Telemetry HUD */}
        <div className="hero-telemetry-hud">
          {/* Terminal Window Header */}
          <div className="hud-header">
            <div className="hud-controls">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
            </div>

            <div className="hud-tab-switcher">
              <button
                className={`hud-tab-btn ${hudTab === "code" ? "active" : ""}`}
                onClick={() => setHudTab("code")}
                aria-pressed={hudTab === "code"}
              >
                <IconCode size={13} />
                <span>engineer.ts</span>
              </button>
              <button
                className={`hud-tab-btn ${hudTab === "metrics" ? "active" : ""}`}
                onClick={() => setHudTab("metrics")}
                aria-pressed={hudTab === "metrics"}
              >
                <IconChartBar size={13} />
                <span>telemetry.stats</span>
              </button>
            </div>

            <div className="hud-tag">
              <IconTerminal2 size={16} />
              <span>LIVE SYSTEM</span>
            </div>
          </div>

          {/* Terminal Body */}
          <div className="hud-body">
            {hudTab === "code" ? (
              <div className="hud-code-snippet">
                <div className="code-table">
                  <div className="code-row">
                    <span className="ln">01</span>
                    <span className="code-line">
                      <span className="kw">const</span>{" "}
                      <span className="var">engineer</span>:{" "}
                      <span className="type">Developer</span> = &#123;
                    </span>
                  </div>
                  <div className="code-row">
                    <span className="ln">02</span>
                    <span className="code-line indent">
                      <span className="prop">name</span>:{" "}
                      <span className="str">&quot;Bahaa Youssof&quot;</span>,
                    </span>
                  </div>
                  <div className="code-row">
                    <span className="ln">03</span>
                    <span className="code-line indent">
                      <span className="prop">role</span>:{" "}
                      <span className="str">&quot;Frontend Engineer&quot;</span>,
                    </span>
                  </div>
                  <div className="code-row">
                    <span className="ln">04</span>
                    <span className="code-line indent">
                      <span className="prop">currentRole</span>:{" "}
                      <span className="str">
                        &quot;Frontend Engineer @ AZM Squad&quot;
                      </span>
                      ,
                    </span>
                  </div>
                  <div className="code-row">
                    <span className="ln">05</span>
                    <span className="code-line indent">
                      <span className="prop">specialties</span>: [
                      <span className="str">&quot;Legal Tech&quot;</span>,{" "}
                      <span className="str">&quot;Enterprise POS&quot;</span>,{" "}
                      <span className="str">&quot;Real-Time Sync&quot;</span>],
                    </span>
                  </div>
                  <div className="code-row">
                    <span className="ln">06</span>
                    <span className="code-line indent">
                      <span className="prop">status</span>:{" "}
                      <span className="str">
                        &quot;Building high-scale SaaS web applications&quot;
                      </span>
                    </span>
                  </div>
                  <div className="code-row">
                    <span className="ln">07</span>
                    <span className="code-line">&#125;;</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="hud-stats-grid">
                {heroMetrics.map((metric) => (
                  <div key={metric.label} className="hud-stat-tile">
                    <div className="stat-top">
                      <span className="stat-value">{metric.value}</span>
                      <span className="stat-live-badge">ONLINE</span>
                    </div>
                    <span className="stat-label">{metric.label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Terminal Command Line */}
            <div className="hud-cmd-line">
              <div className="cmd-left">
                <span className="cmd-prompt">$</span>
                <span className="cmd-text">sys.getTechStack()</span>
                <span className="cmd-flag">--verified</span>
              </div>
            </div>

            {/* Tech Matrix Chips */}
            <div className="hud-tech-matrix">
              {featuredTechnologies.map((tech) => (
                <div key={tech.name} className="hud-tech-chip">
                  <span className="chip-badge">{tech.badge}</span>
                  <span className="chip-name">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
