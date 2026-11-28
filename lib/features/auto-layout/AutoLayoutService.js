export default class AutoLayoutService {

  static $inject = ["graphExtractor", "algorithmSelector", "layoutApplier", "simulationService"];

  constructor(graphExtractor, algorithmSelector, layoutApplier, simulationService) {
    this.graphExtractor = graphExtractor;
    this.algorithmSelector = algorithmSelector;
    this.layoutApplier = layoutApplier;
    this.simulationService = simulationService;
  }

  run(algorithmName = "sugiyama") {
    const extractedPN = this.graphExtractor.extract();

    const algorithm = this.algorithmSelector.select(algorithmName);

    const laidOutPN = algorithm.layout(extractedPN);

    if (laidOutPN && typeof laidOutPN.then === "function") {
      return laidOutPN.then((result) => {
        this.layoutApplier.apply(result);
        return result;
      });
    }

    this.layoutApplier.apply(laidOutPN);
    return laidOutPN;
  }
}
