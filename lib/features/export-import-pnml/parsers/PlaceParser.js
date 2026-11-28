import isEmptyTransitionName from './isEmptyTransitionName.js';
import { EMPTY_TRANSITION_SIZE } from '../../../constants.js';

/**
 * Parses PNML place elements and creates diagram shapes
 */
export default class PlaceParser {
    // Parse place XML node and create place shape
    static parse(placeNode, elementFactory, canvas, root, defaultPnml, findLabel) {
        // Extract attributes from XML
        const id = placeNode.getAttribute('id');
        const positionNode = placeNode.querySelector('graphics > position');
        const dimensionNode = placeNode.querySelector('graphics > dimension');
        const markingNode = placeNode.querySelector('initialMarking > text');

        // Get position and dimensions (with defaults)
        const x = positionNode ? parseFloat(positionNode.getAttribute('x')) : 100;
        const y = positionNode ? parseFloat(positionNode.getAttribute('y')) : 100;
        const pnmlWidth = defaultPnml ? 50 : (dimensionNode ? parseFloat(dimensionNode.getAttribute('x')) : 50);
        const pnmlHeight = defaultPnml ? 50 : (dimensionNode ? parseFloat(dimensionNode.getAttribute('y')) : 50);
        const tokens = markingNode ? parseInt(markingNode.textContent) : 0;
        const label = findLabel(placeNode);
        const isEmptyTransition = isEmptyTransitionName(label?.text);
        const width = isEmptyTransition ? EMPTY_TRANSITION_SIZE.width : pnmlWidth;
        const height = isEmptyTransition ? EMPTY_TRANSITION_SIZE.height : pnmlHeight;

        const colors = parseColors(placeNode);

        // Create a place or an empty transition for recognized silent-step labels
        const place = elementFactory.createShape({
            id: id,
            type: isEmptyTransition ? 'petri:empty_transition' : 'petri:place',
            x: x,
            y: y,
            width: width,
            height: height,
            businessObject: {
                name: '',
                ...(!isEmptyTransition && { tokens }),
                ...(colors && { colors })
            }
        });

        // Add to canvas and return
        canvas.addShape(place, root);
        return place;
    }
}

function parseColors(node) {
    const backgroundNode = node.querySelector('toolspecific[tool="petrinet.io"] > property[key="backgroundColor"]');
    const borderNode = node.querySelector('toolspecific[tool="petrinet.io"] > property[key="borderColor"]');
    const colors = {};

    if (backgroundNode) {
        colors.fill = backgroundNode.getAttribute('value');
    }

    if (borderNode) {
        colors.stroke = borderNode.getAttribute('value');
    }

    return Object.keys(colors).length ? colors : null;
}

