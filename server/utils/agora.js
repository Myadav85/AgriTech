const { RtcTokenBuilder, RtcRole } = require('agora-access-token');

const generateAgoraToken = (channelName, uid = 0, role = RtcRole.PUBLISHER, expireTimeInSeconds = 3600) => {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;

  if (!appId || !appCertificate) {
    if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️ AGORA keys missing in .env. Returning dummy token for local dev.');
        return 'dummy-agora-token';
    }
    throw new Error('Agora App ID or Certificate is missing');
  }

  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expireTimeInSeconds;

  return RtcTokenBuilder.buildTokenWithUid(
    appId, 
    appCertificate, 
    channelName, 
    uid, 
    role, 
    privilegeExpiredTs
  );
};

module.exports = { generateAgoraToken };
