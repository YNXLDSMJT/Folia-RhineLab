// Folia-RhineLab opening sequence markup: four-act graceful choreography.
import { logo } from "../scene/brand";
export const openingMarkup = `<header class="brand"><h1>RHINE LAB</h1><div>ACOUSTIC ARCHIVE</div><p>FOLIA<span>TERMINAL</span></p></header><section id="boot" class="boot" aria-label="系统启动">
    <div class="boot-logo">${logo}</div>
    <div class="boot-sub">ACOUSTIC ARCHIVE SYSTEM</div>
    <div class="scan"><svg viewBox="0 0 1920 1080" aria-hidden="true"><g class="scan-group" fill="none" stroke="var(--boot-ink)" stroke-width="1.6" stroke-linecap="round"><path class="ring-outer"/><path class="ring-light" stroke="var(--boot-light-arc)" stroke-width="2.6"/><path class="ring-inner-a"/><path class="ring-inner-b"/><path class="ring-side-a"/><path class="ring-side-b"/><circle class="orbit-dot" r="5.5" fill="var(--boot-accent)" stroke="none"/><circle class="orbit-dot" r="5.5" fill="var(--boot-accent)" stroke="none"/><circle class="scan-core" cx="960" cy="540" r="4" fill="var(--boot-ink)" stroke="none"/></g></svg><span class="scan-caption">PERMISSION AUTHORIZED</span></div>
    <div class="welcome"><div class="welcome-heading">WELCOME TO</div><div class="welcome-company"><strong>RHINE LAB</strong><i class="welcome-rule" aria-hidden="true"></i></div><div class="welcome-database">ACOUSTIC ARCHIVE　·　DATABASE</div><div class="welcome-logo">${logo}</div><div class="welcome-media" data-active="false" aria-live="polite"><div class="welcome-media-cover"><img alt=""/><span>RL</span></div><div class="welcome-media-copy"><small>CURRENT ARCHIVE</small><strong></strong><em></em></div></div></div>
  </section>
<div class="powered">POWERED BY <b>RHINE LAB</b><i></i></div>`;
