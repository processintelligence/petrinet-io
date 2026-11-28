import isEmptyTransitionName from './isEmptyTransitionName.js';
import { EMPTY_TRANSITION_SIZE } from '../../../constants.js';

/**
 * Parses PNML transition elements and creates diagram shapes
 */
export default class TransitionParser {
    // Parse transition XML node and create transition shape
    static parse(transitionNode, elementFactory, canvas, root, defaultPnml, findLabel) {
        // Extract attributes from XML
        const id = transitionNode.getAttribute('id');
        const positionNode = transitionNode.querySelector('graphics > position');
        const dimensionNode = transitionNode.querySelector('graphics > dimension');

        // Get position and dimensions (with defaults)
        const x = positionNode ? parseFloat(positionNode.getAttribute('x')) : 100;
        const y = positionNode ? parseFloat(positionNode.getAttribute('y')) : 100;
        const pnmlWidth = defaultPnml ? 70 : (dimensionNode ? parseFloat(dimensionNode.getAttribute('x')) : 70);
        const pnmlHeight = defaultPnml ? 70 : (dimensionNode ? parseFloat(dimensionNode.getAttribute('y')) : 70);
        
        // Extract label information
        const label = findLabel(transitionNode);
        const name = label ? label.text : '';
        const labelOffsetX = label ? label.offsetX : null;
        const labelOffsetY = label ? label.offsetY : null;
        const colors = parseColors(transitionNode);

        // Check if this is an empty transition (filled rectangle)
        let isEmptyTransition = isEmptyTransitionName(name);
        
        // Check direct toolspecific node
        const toolspecificDirect = transitionNode.querySelector(':scope > toolspecific');
        if (toolspecificDirect && toolspecificDirect.getAttribute('tool') === 'petrinet.io') {
            const propertyNode = toolspecificDirect.querySelector('property[key="transitionType"]');
            if (propertyNode && propertyNode.getAttribute('value') === 'empty') {
                isEmptyTransition = true;
            }
        }
        
        // Check graphics toolspecific node if not found
        if (!isEmptyTransition) {
            const toolspecificGraphics = transitionNode.querySelector('graphics > toolspecific');
            if (toolspecificGraphics && toolspecificGraphics.getAttribute('tool') === 'petrinet.io') {
                const propertyNode = toolspecificGraphics.querySelector('property[key="transitionType"]');
                if (propertyNode && propertyNode.getAttribute('value') === 'empty') {
                    isEmptyTransition = true;
                }
            }
        }

        const width = isEmptyTransition ? EMPTY_TRANSITION_SIZE.width : pnmlWidth;
        const height = isEmptyTransition ? EMPTY_TRANSITION_SIZE.height : pnmlHeight;

        // Determine transition type
        const transitionType = isEmptyTransition ? 'petri:empty_transition' : 'petri:transition';
        
        // Create transition shape
        const transition = elementFactory.createShape({
            id: id,
            type: transitionType,
            x: x,
            y: y,
            width: width,
            height: height,
            businessObject: {
                name: isEmptyTransition ? '' : name,
                ...(colors && { colors }),
                ...(!isEmptyTransition && labelOffsetX !== null && labelOffsetY !== null && {
                    labelOffset: { x: labelOffsetX, y: labelOffsetY }
                })
            }
        });

        // Add to canvas and return
        canvas.addShape(transition, root);
        return transition;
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

