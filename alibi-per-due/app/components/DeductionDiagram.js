import { el } from '../i18n.js';
import { renderConvergenceDiagram } from '../diagrams/ConvergenceDiagram.js';
import { renderSeatingPhase1, renderSeatingPhase2 } from '../diagrams/SeatingDiagram.js';
import { renderAudioTimeline } from '../diagrams/AudioTimeline.js';
import { renderBalancePhase1, renderBalancePhase2 } from '../diagrams/BalanceDiagram.js';
import { renderRailwayDiagram } from '../diagrams/RailwayDiagram.js';
import { renderPolybiusCipherGrid, renderDirectionalCipherGrid } from '../diagrams/CipherGrid.js';
import { renderMaterialPhase1, renderMaterialPhase2 } from '../diagrams/MaterialComparison.js';
import { renderTelephonePhase1, renderTelephonePhase2 } from '../diagrams/TelephoneTimeline.js';
import { renderPowerConsumption } from '../diagrams/PowerConsumption.js';
import { renderStarGrid } from '../diagrams/StarGrid.js';
import { renderWinePhase1, renderWinePhase2 } from '../diagrams/WineComparison.js';
import { renderTidePhase1, renderTidePhase2 } from '../diagrams/TideDiagram.js';
import { renderClockComparison } from '../diagrams/ClockComparison.js';
import { renderMusicSequence } from '../diagrams/MusicSequence.js';
import { renderElevatorPhase1, renderElevatorPhase2Table } from '../diagrams/ElevatorDiagram.js';

export { renderConvergenceDiagram };

export function renderCaseDiagrams({ phase, caseId, solutionData, caseSecret, t }) {
  const labels = caseSecret.diagramLabels || {};
  const d = solutionData.diagrams || {};
  const wrap = el('div', { className: 'diagram-stack' });

  if (caseId === '01') {
    if (phase === 1) {
      wrap.appendChild(renderSeatingPhase1({ data: d.seating, labels, t }));
    } else {
      wrap.appendChild(renderAudioTimeline({ data: d.audioTimeline, labels, t }));
      wrap.appendChild(renderSeatingPhase2({ data: d.seating, labels, t }));
    }
  } else if (caseId === '02') {
    if (phase === 1) {
      wrap.appendChild(renderBalancePhase1({ data: d.balance, labels, t }));
    } else {
      wrap.appendChild(renderBalancePhase2({ data: d.balance, labels, t }));
    }
  } else if (caseId === '03') {
    if (phase === 1) {
      wrap.appendChild(renderRailwayDiagram({ data: d.railway, labels, t }));
    } else {
      wrap.appendChild(renderPolybiusCipherGrid({ data: d.cipherGrid, labels, t }));
    }
  } else if (caseId === '04') {
    if (phase === 1) {
      wrap.appendChild(renderMaterialPhase1({ data: d.materialComparison, labels, t }));
    } else {
      wrap.appendChild(renderMaterialPhase2({ data: d.materialComparison, labels, t }));
    }
  } else if (caseId === '05') {
    if (phase === 1) {
      wrap.appendChild(renderTelephonePhase1({ data: d.telephoneTimeline, labels, t }));
    } else {
      wrap.appendChild(renderTelephonePhase2({ data: d.telephoneTimeline, labels, t }));
    }
  } else if (caseId === '06') {
    if (phase === 1) {
      wrap.appendChild(renderPowerConsumption({ data: d.power, labels, t }));
    } else {
      wrap.appendChild(renderStarGrid({ data: d.starGrid, labels, t }));
    }
  } else if (caseId === '07') {
    if (phase === 1) {
      wrap.appendChild(renderWinePhase1({ data: d.wine, labels, t }));
    } else {
      wrap.appendChild(renderWinePhase2({ data: d.wine, labels, t }));
    }
  } else if (caseId === '08') {
    if (phase === 1) {
      wrap.appendChild(renderTidePhase1({ data: d.tide, labels, t }));
    } else {
      wrap.appendChild(renderTidePhase2({ data: d.tide, labels, t }));
    }
  } else if (caseId === '09') {
    if (phase === 1) {
      wrap.appendChild(renderClockComparison({ data: d.clocks, labels, t }));
    } else {
      wrap.appendChild(renderMusicSequence({ data: d.musicSequence, labels, t }));
    }
  } else if (caseId === '10') {
    if (phase === 1) {
      wrap.appendChild(renderElevatorPhase1({ data: d.elevator, labels, t }));
    } else {
      wrap.appendChild(renderDirectionalCipherGrid({ data: d.directionalGrid, labels, t }));
      wrap.appendChild(renderElevatorPhase2Table({ data: d.elevator, labels, t }));
    }
  }

  return wrap;
}
