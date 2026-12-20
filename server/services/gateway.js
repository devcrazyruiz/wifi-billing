// Mock gateway: logs instead of talking to a router.
// Later, replace the bodies with MikroTik API calls (same two functions).
export const authorizeDevice = async (mac, minutes) => {
  console.log(`[gateway] AUTHORIZE ${mac} for ${minutes} min`);
};

export const revokeDevice = async (mac) => {
  console.log(`[gateway] REVOKE ${mac}`);
};
