export default class PreserveConnectionWaypoints {

  static $inject = ["eventBus"];

  constructor(eventBus) {
    this.eventBus = eventBus;

    eventBus.on("commandStack.shape.resize.preExecute", this.preserveWaypoints, this);
    eventBus.on(
      ["commandStack.shape.resize.executed", "commandStack.shape.resize.reverted"],
      this.refreshConnectedConnections,
      this
    );
  }

  preserveWaypoints(event) {
    const shape = event.context?.shape;

    if (!isPetriNode(shape)) {
      return;
    }

    event.context.hints = {
      ...event.context.hints,
      layout: false
    };
  }

  refreshConnectedConnections(event) {
    const shape = event.context?.shape;

    if (!isPetriNode(shape)) {
      return;
    }

    const connections = new Set([
      ...(shape.incoming || []),
      ...(shape.outgoing || [])
    ]);

    for (const connection of connections) {
      this.eventBus.fire("element.changed", { element: connection });
    }
  }
}

function isPetriNode(shape) {
  return shape && [
    "petri:place",
    "petri:transition",
    "petri:empty_transition"
  ].includes(shape.type);
}
