// Central image map. Illustrations and proof photos were generated in Google Flow.
export const photos: Record<string, any> = {
  material: require('../assets/proof/material.png'),
  cutting: require('../assets/proof/cutting.png'),
  welding: require('../assets/proof/welding.png'),
  machining: require('../assets/proof/machining.png'),
  painting: require('../assets/proof/painting.png'),
  qc: require('../assets/proof/qc.png'),
  dispatch: require('../assets/proof/dispatch.png'),
  breakdown: require('../assets/proof/breakdown.png'),
};

export const art = {
  owner: require('../assets/images/onboard-owner.png'),
  worker: require('../assets/images/onboard-worker.png'),
  client: require('../assets/images/onboard-client.png'),
  empty: require('../assets/images/empty.png'),
};

/** Resolve a photo key (bundled sample) or a real camera URI. */
export const img = (k: string) => photos[k] ?? { uri: k };
