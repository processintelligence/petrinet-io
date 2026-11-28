import BaseLayouter from 'diagram-js/lib/layout/BaseLayouter.js';

export default class DockedConnectionLayouter extends BaseLayouter {

  static $inject = [ 'connectionDocking' ];

  constructor(connectionDocking) {
    super();

    this.connectionDocking = connectionDocking;
  }

  layoutConnection(connection, hints) {
    const waypoints = super.layoutConnection(connection, hints);
    const connectionToDock = { ...connection, waypoints };

    return this.connectionDocking
      .getCroppedWaypoints(
        connectionToDock,
        hints?.source || connection.source,
        hints?.target || connection.target
      )
      .map(({ x, y }) => ({ x, y }));
  }
}
