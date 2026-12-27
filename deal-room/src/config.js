'use strict';
const path = require('path');

function list(v) { return (v || '').split(',').map((s) => s.trim()).filter(Boolean); }

function loadConfig(env = process.env) {
  const port = parseInt(env.PORT || '3000', 10);
  const isProd = env.NODE_ENV === 'production';
  const teamRoles = {};
  list(env.TEAM_ROLES).forEach((pair) => {
    const i = pair.lastIndexOf(':');
    if (i > 0) teamRoles[pair.slice(0, i).toLowerCase()] = pair.slice(i + 1).trim().toLowerCase();
  });
  // Admins: ADMIN_EMAILS (TEAM_EMAILS / TEAM_ROLES keys are accepted as legacy aliases).
  const adminEmails = [];
  [...list(env.ADMIN_EMAILS), ...list(env.TEAM_EMAILS), ...Object.keys(teamRoles)].forEach((e) => {
    e = e.toLowerCase();
    if (!adminEmails.includes(e)) adminEmails.push(e);
  });
  // Dispo reps: DISPO_REP_EMAILS="rep1@x.com:Rep One,rep2@x.com:Rep Two" -> { email: name }
  const repEmails = {};
  list(env.DISPO_REP_EMAILS).forEach((pair) => {
    const i = pair.indexOf(':');
    const email = (i > 0 ? pair.slice(0, i) : pair).trim().toLowerCase();
    const name = i > 0 ? pair.slice(i + 1).trim() : email.split('@')[0];
    if (email) repEmails[email] = name || email.split('@')[0];
  });
  let fieldMap = {};
  try { fieldMap = env.GHL_FIELD_MAP ? JSON.parse(env.GHL_FIELD_MAP) : {}; } catch (e) { fieldMap = {}; }
  let stageMap = {};
  try { stageMap = env.GHL_STAGE_MAP ? JSON.parse(env.GHL_STAGE_MAP) : {}; } catch (e) { stageMap = {}; }
  return {
    isProd,
    port,
    siteRoot: env.SITE_ROOT ? path.resolve(env.SITE_ROOT) : path.resolve(__dirname, '..', '..'),
    databaseUrl: env.DATABASE_URL || '',
    sqlitePath: env.SQLITE_PATH || path.resolve(__dirname, '..', 'data', 'deal-room.sqlite'),
    sessionSecret: env.SESSION_SECRET || (isProd ? '' : 'dev-only-session-secret-change-me'),
    apiKey: env.DEAL_ROOM_API_KEY || '',
    ghlSecret: env.GHL_WEBHOOK_SECRET || '',
    ghlLocationId: env.GHL_LOCATION_ID || 'JWrxhCfzKypakgaWZVom',
    ghlNovationPipelineId: env.GHL_PIPELINE_NOVATION_ID || 'FdrX2oRqM9wm5j3Mg6UL',
    ghlCashPipelineId: env.GHL_PIPELINE_CASH_ID || '',
    ghlCreativePipelineId: env.GHL_PIPELINE_CREATIVE_ID || '',
    ghlWholetailPipelineId: env.GHL_PIPELINE_WHOLETAIL_ID || '',
    ghlPropertyAddressFieldId: env.GHL_PROPERTY_ADDRESS_FIELD_ID || 'o4jY6TfsOzw6Jp03IAJJ',
    ghlFieldMap: fieldMap,
    ghlStageMap: stageMap,
    slackBotToken: env.SLACK_BOT_TOKEN || '',
    slackSigningSecret: env.SLACK_SIGNING_SECRET || '',
    slackAutoCreate: env.SLACK_AUTO_CREATE_CHANNELS === 'true',
    // Slack team roster. Always invited to every #deal-<address> channel (Joey's ID also gives the Grok bots access).
    // Override with SLACK_ALWAYS_INVITE_IDS="U1,U2" and SLACK_REP_USER_MAP="email:U1,email:U2".
    slackAlwaysInviteIds: env.SLACK_ALWAYS_INVITE_IDS
      ? env.SLACK_ALWAYS_INVITE_IDS.split(',').map((x) => x.trim()).filter(Boolean)
      : ['U08SHBCRW15', 'U0BKC3YF1TL', 'U0CV7SCJ908', 'U0B1J6M824T'],
    slackRepUserMap: env.SLACK_REP_USER_MAP
      ? Object.fromEntries(env.SLACK_REP_USER_MAP.split(',').map((p) => p.split(':').map((x) => x.trim())).filter((p) => p[0] && p[1]).map(([e, id]) => [e.toLowerCase(), id]))
      : {
        'saadehmo@gmail.com': 'U0AV63PBAHK',
        'taylorbuyshomes01@gmail.com': 'U0B7KT6QZPB',
        'kevin4stevens@gmail.com': 'U0B8KKGGT7D',
        'joey@lschomeinvestments.org': 'U08SHBCRW15',
      },
    resendKey: env.RESEND_API_KEY || '',
    smtp: { host: env.SMTP_HOST || '', port: parseInt(env.SMTP_PORT || '587', 10), user: env.SMTP_USER || '', pass: env.SMTP_PASS || '' },
    emailFrom: env.EMAIL_FROM || 'Dispo Desk Deal Room <team@lschomeinvestments.org>',
    adminEmails,
    repEmails,
    teamRoles,
    teamNotifyEmail: env.TEAM_NOTIFY_EMAIL || 'team@lschomeinvestments.org',
    novationNotifyEmail: env.NOVATION_NOTIFY_EMAIL || 'team@lschomeinvestments.org',
    cashNotifyEmail: env.CASH_NOTIFY_EMAIL || 'dispo@lschomeinvestments.org',
    sendWelcome: env.DEAL_ROOM_SEND_WELCOME === 'true',
    baseUrl: (env.APP_BASE_URL || `http://localhost:${port}`).replace(/\/+$/, ''),
    canonicalHost: env.CANONICAL_HOST || 'www.godispodesk.com',
    dsmDefaultPhone: env.DSM_DEFAULT_PHONE || '(470) 942-2958',
    jvSupportEmail: 'dispo@lschomeinvestments.org',
    coachingUrl: env.COACHING_URL || 'https://streamyard.com/nfztd44z4f',
    partnerGuidePdf: env.PARTNER_GUIDE_PDF || '/documents/Dispo-Desk-JV-Novation-Partner-Guide.pdf',
    notifyThrottleMs: parseInt(env.NOTIFY_THROTTLE_MS || String(10 * 60 * 1000), 10),
    loginIpLimit: parseInt(env.LOGIN_IP_LIMIT || '20', 10),
    loginEmailLimit: parseInt(env.LOGIN_EMAIL_LIMIT || '5', 10),
    sessionDays: 30,
    magicLinkMinutes: 15,
  };
}

module.exports = { loadConfig };
