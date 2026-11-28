import { layout } from "graphlay";

export default class Graphlay {

  async layout(petriNet) {
    if (!petriNet.nodes || petriNet.nodes.length === 0) {
      return petriNet;
    }

    const nodeIndexById = new Map(
      petriNet.nodes.map((node, index) => [node.id, index])
    );

    const drawing = await layout({
      graph: {
        nodes: petriNet.nodes.map((node) => {
          const width = Number.isFinite(node.width) ? node.width : 40;
          const height = Number.isFinite(node.height) ? node.height : 40;

          return {
            key: node.id,
            size: { width, height }
          };
        }),
        edges: petriNet.edges
          .filter((edge) => nodeIndexById.has(edge.source) && nodeIndexById.has(edge.target))
          .map((edge) => ({
            source: nodeIndexById.get(edge.source),
            target: nodeIndexById.get(edge.target)
          }))
      },
      preset: "layered",
      options: {
        routing: {
          merge_edges: "both",
          // style: "diagonal"
        }
      }
    });

    const nodes = petriNet.nodes.map((node, index) => {
      const center = drawing.nodes[index]?.center;

      if (!center || !Number.isFinite(center.x) || !Number.isFinite(center.y)) {
        return node;
      }

      return {
        ...node,
        x: center.x - (Number.isFinite(node.width) ? node.width : 40) / 2,
        y: center.y - (Number.isFinite(node.height) ? node.height : 40) / 2
      };
    });

    const edges = petriNet.edges.map((edge) => ({ ...edge }));
    let routeIndex = 0;

    for (let edgeIndex = 0; edgeIndex < petriNet.edges.length; edgeIndex++) {
      const edge = petriNet.edges[edgeIndex];

      if (!nodeIndexById.has(edge.source) || !nodeIndexById.has(edge.target)) {
        continue;
      }

      const points = drawing.edges[routeIndex]?.points;
      routeIndex++;

      if (Array.isArray(points) && points.length >= 2) {
        edges[edgeIndex].waypoints = points.map(({ x, y }) => ({ x, y }));
      }
    }

    return { ...petriNet, nodes, edges };
  }
}
