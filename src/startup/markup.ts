// Folia-RhineLab opening sequence markup aligned with RhineLabUI 25fps choreography.
// Preserves original oscilloscope hexagon emblem and now-playing archive preview card.
import { logo } from "../scene/brand";
export const openingMarkup = `<header class="brand"><h1>RHINE LAB</h1><div>ACOUSTIC ARCHIVE</div><p>FOLIA<span>TERMINAL</span></p></header><section id="boot" class="boot" aria-label="系统启动">
    <div class="access-text"></div>
    <div class="boot-logo">${logo}</div>
    <div class="auth-status"><span aria-hidden="true">▸</span><span id="auth-message"></span><i></i></div>
    <div class="scan"><svg viewBox="0 0 1920 1080" aria-hidden="true"><g class="scan-group" fill="none" stroke="var(--boot-ink)" stroke-width="1.8" stroke-linecap="round"><path class="ring-outer"/><path class="ring-light" stroke="var(--boot-light-arc)" stroke-width="3.6"/><path class="ring-inner-a"/><path class="ring-inner-b"/><path class="ring-side-a"/><path class="ring-side-b"/><circle class="orbit-dot" r="5" fill="var(--boot-accent)" stroke="none"/><circle class="orbit-dot" r="5" fill="var(--boot-accent)" stroke="none"/><circle class="scan-core" cx="959.5" cy="539.5" r="4" fill="var(--boot-ink)" stroke="none"/></g></svg><span class="scan-caption">PERMISSION AUTHORIZED</span></div>
    <div class="welcome-panel" aria-hidden="true"></div>
    <div class="welcome"><div class="welcome-heading">WELCOME TO</div><div class="welcome-company"><strong class="welcome-company-base"><span>RHINE LAB</span></strong><span class="welcome-highlight" aria-hidden="true"><strong><span>RHINE LAB</span></strong></span></div><div class="welcome-database">ACOUSTIC ARCHIVE · DATABASE</div><div class="welcome-logo">${logo}</div><div class="welcome-media" data-active="false" aria-live="polite"><div class="welcome-media-cover"><img alt=""/><span>RL</span></div><div class="welcome-media-copy"><small>CURRENT ARCHIVE</small><strong></strong><em></em></div></div></div>
    <div class="boot-white" aria-hidden="true"></div>
  </section>
<div class="powered">POWERED BY <b>RHINE LAB</b><i></i></div>`;
