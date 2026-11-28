export default class AlgorithmSelector {

  static $inject = ["sugiyamaLayoutAlgorithm", "circularLayoutAlgorithm", "forceDirectedLayoutAlgorithm", "graphlayLayoutAlgorithm"]

  constructor(sugiyamaLayoutAlgorithm, circularLayoutAlgorithm, forceDirectedLayoutAlgorithm, graphlayLayoutAlgorithm) {
    this.sugiyamaLayoutAlgorithm = sugiyamaLayoutAlgorithm;
    this.circularLayoutAlgorithm = circularLayoutAlgorithm;
    this.forceDirectedLayoutAlgorithm = forceDirectedLayoutAlgorithm;
    this.graphlayLayoutAlgorithm = graphlayLayoutAlgorithm;
  }

  select(algorithmName = "sugiyama") {
    if (algorithmName === "circular") {
      return this.circularLayoutAlgorithm;
    }

    if (algorithmName === "force-directed") {
      return this.forceDirectedLayoutAlgorithm;
    }

    if (algorithmName === "graphlay") {
      return this.graphlayLayoutAlgorithm;
    }

    return this.sugiyamaLayoutAlgorithm;
  }
}
