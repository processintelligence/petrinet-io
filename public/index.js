import PetriNetIO from '../lib/index'; // or from 'petrinet-io' after install

const petrinetio = new PetriNetIO({
  container: '#container'
});

window.petrinetio = petrinetio;
window.dispatchEvent(new CustomEvent('petrinetio:ready', {
  detail: { petrinetio }
}));

bindAction('js-open-pnml', () => {
  const adjustLayout = document.getElementById('js-adjust-layout')?.checked ?? true;

  return petrinetio.loadFromFile().then((imported) => {
    if (!imported || !adjustLayout) {
      return;
    }

    petrinetio.resizePlaces(30);
    petrinetio.resizeTransitionsByLabelHeight(40);
    return petrinetio.runAutoLayout('graphlay');
  });
});

bindAction('js-download-pnml', () => petrinetio.exportPNML());

bindAction('js-download-tpn', () => petrinetio.exportTpn());

bindAction('js-download-svg', () => petrinetio.exportSVG());

bindAction('js-download-pdf', () => petrinetio.exportPDF());

bindAction('js-properties', () => console.log(petrinetio.getPetriNet()));

bindAction('js-sugiyama', () => petrinetio.runAutoLayout('sugiyama'));

bindAction('js-circular', () => petrinetio.runAutoLayout('circular'));

bindAction('js-force', () => petrinetio.runAutoLayout('force-directed'));

bindAction('js-graphlay', () => petrinetio.runAutoLayout('graphlay'));

bindAction('js-resize-places', () => {
  const size = promptForElementSize('places');
  if (!size) {
    return;
  }
  petrinetio.resizePlaces(size);
});

bindAction('js-resize-transitions', () => {
  const size = promptForElementSize('transitions');
  if (!size) {
    return;
  }
  petrinetio.resizeTransitions(size);
});

bindAction('js-resize-transitions-by-label', () => {
  const height = promptForTransitionHeight();
  if (height === null) {
    return;
  }
  petrinetio.resizeTransitionsByLabelHeight(height);
});

function bindAction(id, action) {
  const element = document.getElementById(id);
  if (!element) {
    return;
  }

  element.addEventListener('click', () => {
    const result = action();
    if (result && typeof result.then === 'function') {
      result.then(() => dispatchModelAction(id));
      return;
    }
    dispatchModelAction(id);
  });
}

function dispatchModelAction(id) {
  window.dispatchEvent(new CustomEvent('petrinetio:model-action', {
    detail: { id }
  }));
}

function promptForElementSize(elementLabel) {
  let value = 40;
  if (elementLabel == 'transitions') {
    value = window.prompt(`Enter size for all ${elementLabel} (for example 40 or 80x40):`, '40');
  } else {
    value = window.prompt(`Enter size for all ${elementLabel} (for example 30):`, '30');
  }
  if (!value) {
    return null;
  }
  const parts = value.trim().toLowerCase().split(/[x, ]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 2) {
    window.alert('Enter a size like 50 or 50x70.');
    return null;
  }
  let width = Number(parts[0]);
  let height = Number(parts[1] || parts[0]);

  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    window.alert('Width and height must be positive numbers.');
    return null;
  }

  if (elementLabel == 'places') {
    height = width;
  }
  return {width, height};
}

function promptForTransitionHeight() {
  const value = window.prompt('Enter height for labeled transitions:', '40');
  if (value === null || value.trim() === '') {
    return null;
  }

  const height = Number(value.trim());
  if (!Number.isFinite(height) || height < 10) {
    window.alert('Height must be a number of at least 10 pixels.');
    return null;
  }

  return height;
}
