'use strict';
const express = require('express');
const U = require('../util');

/** Candidate payload keys per logical field. Override/extend with GHL_FIELD_MAP (JSON: {"field": ["key.path", ...]}). */
const DEFAULT_MAP = {
  opportunity_id: ['opportunity_id', 'opportunityId', 'opportunity.id'],
  pipeline_id: ['pipeline_id', 'pipelineId', 'opportunity.pipeline_id', 'opportunity.pipelineId'],
  stage: ['stage', 'pipeline_stage', 'pipleline_stage', 'pipeline_stage_name', 'pipelineStageName', 'opportunity.stage', 'opportunity.pipeline_stage_name'],
  stage_id: ['pipeline_stage_id', 'pipelineStageId', 'opportunity.pipeline_stage_id', 'opportunity.pipelineStageId'],
  contact_id: ['contact_id', 'contactId', 'contact.id'],
  email: ['email', 'contact.email', 'contact_email', 'contactEmail'],
  phone: ['phone', 'contact.phone', 'contact_phone'],
  full_name: ['full_name', 'contact.name', 'contact_name', 'contactName'],
  first_name: ['first_name', 'firstName', 'contact.firstName'],
  last_name: ['last_name', 'lastName', 'contact.lastName'],
  property_address: ['property_address', 'propertyAddress', 'customData.property_address'],
  city_state: ['city_state', 'cityState', 'customData.city_state'],
  city: ['city', 'property_city'],
  state: ['state', 'property_state'],
  seller_coe_date: ['seller_coe_date', 'sellerCoeDate', 'seller_coe', 'customData.seller_coe_date'],
  jv_buyer_coe_date: ['jv_buyer_coe_date', 'jvBuyerCoeDate', 'buyer_coe_date', 'jv_coe_date', 'customData.jv_buyer_coe_date'],
  is_foreclosure: ['is_foreclosure', 'foreclosure', 'isForeclosure', 'customData.is_foreclosure'],
  title_opened_date: ['title_opened_date', 'titleOpenedDate'],
  assigned_realtor: ['assigned_realtor', 'assignedRealtor'],
  assigned_dispo_rep_email: ['assigned_dispo_rep_email', 'dispo_rep_email', 'assigned_rep_email', 'assigned_to_email', 'assignedTo.email', 'opportunity.assignedTo.email'],
  assigned_dispo_rep_name: ['assigned_dispo_rep_name', 'dispo_rep_name', 'dispo_rep', 'assigned_rep', 'assigned_to_name', 'assignedToName', 'assignedTo.name', 'opportunity.assignedTo.name'],
  dsm_crm_phone: ['dsm_crm_phone', 'dsm_phone', 'dispo_success_manager_phone', 'customData.dsm_crm_phone'],
  drive_folder_url: ['drive_folder_url', 'driveFolderUrl', 'drive_link', 'google_drive_link'],
  exit_type: ['exit_type', 'exitType', 'exit_strategy', 'customData.exit_type'],
  in_escrow: ['in_escrow', 'inEscrow', 'customData.in_escrow'],
  location_id: ['location_id', 'locationId', 'location.id'],
};

function get(obj, dotted) {
  return dotted.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);
}
function pick(payload, keys) {
  for (const k of keys) {
    const v = get(payload, k);
    if (v !== undefined && v !== null && String(v).trim() !== '') return typeof v === 'string' ? v.trim() : v;
  }
  return undefined;
}
function customFieldById(payload, id) {
  const lists = [payload.customFields, payload.custom_fields, payload.opportunity && payload.opportunity.customFields].filter(Array.isArray);
  for (const list of lists) {
    const hit = list.find((f) => f && (f.id === id || f.field_id === id || f.fieldId === id));
    if (hit) { const v = hit.fieldValue !== undefined ? hit.fieldValue : (hit.value !== undefined ? hit.value : hit.field_value); if (v) return String(v).trim(); }
  }
  return undefined;
}
function toDate(v) {
  if (!v) return undefined;
  const s = String(v).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  const t = Date.parse(s);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString().slice(0, 10);
}
const truthy = (v) => v === true || /^(true|yes|y|1|foreclosure)$/i.test(String(v || '').trim());

/** Accepts the enum values or friendly labels (Cash, Novations, Creative / Sub2 / Seller Finance, Wholetails). */
function parseExit(v) {
  const t = String(v).toLowerCase();
  if (/wholetail|whole[\s-]?tail/.test(t)) return 'wholetail';
  if (/novation|market/.test(t)) return 'novation';
  if (/creative|sub2|subject|seller[\s-]?financ|wrap|lease/.test(t)) return 'creative';
  if (/cash|wholesale|assign/.test(t)) return 'cash';
  return undefined;
}

function normalize(payload, config) {
  const map = { ...DEFAULT_MAP };
  Object.entries(config.ghlFieldMap || {}).forEach(([k, v]) => { map[k] = ([]).concat(v).concat(map[k] || []); });
  const f = {};
  Object.keys(map).forEach((k) => { f[k] = pick(payload, map[k]); });
  if (!f.opportunity_id && /^Opportunity/i.test(String(payload.type || '')) && payload.id) f.opportunity_id = String(payload.id);
  if (!f.pipeline_id && payload.pipelineId) f.pipeline_id = payload.pipelineId;
  f.property_address = f.property_address || customFieldById(payload, config.ghlPropertyAddressFieldId);
  const name = f.full_name || [f.first_name, f.last_name].filter(Boolean).join(' ') || undefined;
  const stage = f.stage || (f.stage_id && config.ghlStageMap[f.stage_id]) || f.stage_id;
  const cityState = f.city_state || [f.city, f.state].filter(Boolean).join(', ') || undefined;
  return {
    opportunity_id: f.opportunity_id ? String(f.opportunity_id) : undefined,
    pipeline_id: f.pipeline_id,
    stage,
    contact_id: f.contact_id,
    email: f.email ? U.normEmail(f.email) : undefined,
    phone: f.phone,
    name,
    property_address: f.property_address,
    city_state: cityState,
    seller_coe_date: toDate(f.seller_coe_date),
    jv_buyer_coe_date: toDate(f.jv_buyer_coe_date),
    is_foreclosure: f.is_foreclosure !== undefined ? truthy(f.is_foreclosure) : undefined,
    title_opened_date: toDate(f.title_opened_date),
    assigned_realtor: f.assigned_realtor,
    assigned_dispo_rep_email: f.assigned_dispo_rep_email && U.isEmail(U.normEmail(f.assigned_dispo_rep_email)) ? U.normEmail(f.assigned_dispo_rep_email) : undefined,
    assigned_dispo_rep_name: f.assigned_dispo_rep_name ? String(f.assigned_dispo_rep_name).slice(0, 80) : undefined,
    dsm_crm_phone: f.dsm_crm_phone ? String(f.dsm_crm_phone).replace(/[^0-9+()\-.\s]/g, '').slice(0, 30) : undefined,
    drive_folder_url: f.drive_folder_url && U.isHttpUrl(String(f.drive_folder_url)) ? String(f.drive_folder_url) : undefined,
    exit_type: f.exit_type ? parseExit(f.exit_type) : undefined,
    in_escrow: f.in_escrow !== undefined ? truthy(f.in_escrow) : undefined,
    location_id: f.location_id,
  };
}

function extractSecret(req) {
  const h = req.get('x-deal-room-secret');
  if (h) return h;
  const a = req.get('authorization') || '';
  return /^Bearer\s+/i.test(a) ? a.replace(/^Bearer\s+/i, '') : '';
}

function ghlRouter(ctx) {
  const { domain, config, auth } = ctx;
  const r = express.Router();
  r.post('/deal-sync', async (req, res) => {
    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    if (!config.ghlSecret) { await domain.audit('ghl', payload, 'not_configured'); return res.status(503).json({ error: 'GHL webhook secret is not configured' }); }
    if (!U.safeEqual(extractSecret(req), config.ghlSecret)) {
      await domain.audit('ghl', { note: 'bad secret' }, 'unauthorized');
      return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
      const n = normalize(payload, config);
      if (n.location_id && n.location_id !== config.ghlLocationId) {
        await domain.audit('ghl', payload, 'wrong_location');
        return res.status(422).json({ error: 'Unsupported GHL location' });
      }
      let exit = n.exit_type;
      if (!exit && n.pipeline_id) {
        const byPipeline = [
          [config.ghlNovationPipelineId, 'novation'], [config.ghlCashPipelineId, 'cash'],
          [config.ghlCreativePipelineId, 'creative'], [config.ghlWholetailPipelineId, 'wholetail'],
        ].find(([id]) => id && id === n.pipeline_id);
        if (byPipeline) exit = byPipeline[1];
      }
      if (!exit) { await domain.audit('ghl', payload, 'unsupported_pipeline'); return res.status(422).json({ error: 'Unsupported pipeline; send exit_type or a configured pipeline id' }); }
      const missing = [];
      if (!n.opportunity_id) missing.push('opportunity id');
      if (!n.email || !U.isEmail(n.email)) missing.push('JV partner email');
      if (!n.property_address) missing.push('property_address');
      if (missing.length) { await domain.audit('ghl', payload, 'invalid'); return res.status(422).json({ error: 'Missing required: ' + missing.join(', ') }); }

      const { deal, partner, created } = await domain.upsertDeal({
        ghl_opportunity_id: n.opportunity_id, ghl_pipeline_id: n.pipeline_id, property_address: String(n.property_address).slice(0, 300),
        city_state: n.city_state, exit_type: exit, stage: n.stage, seller_coe_date: n.seller_coe_date, jv_buyer_coe_date: n.jv_buyer_coe_date,
        is_foreclosure: n.is_foreclosure, in_escrow: n.in_escrow, title_opened_date: n.title_opened_date, assigned_realtor: n.assigned_realtor,
        assigned_dispo_rep_email: n.assigned_dispo_rep_email, assigned_dispo_rep_name: n.assigned_dispo_rep_name, dsm_crm_phone: n.dsm_crm_phone,
        drive_folder_url: n.drive_folder_url, _updated_by: 'ghl',
      }, { partner: { email: n.email, name: n.name, phone: n.phone, ghl_contact_id: n.contact_id } });
      await domain.audit('ghl', payload, created ? 'created' : 'updated');
      if (created && config.sendWelcome) auth.requestLink(partner.email, { welcome: true }).catch((e) => console.error('[deal-room] welcome failed:', e.message));
      return res.status(created ? 201 : 200).json({ ok: true, created, deal: { id: deal.id, slug: deal.slug, stage: deal.stage, exit_type: deal.exit_type } });
    } catch (e) {
      console.error('[deal-room] ghl sync failed:', e.message);
      await domain.audit('ghl', payload, 'error');
      return res.status(500).json({ error: 'Sync failed' });
    }
  });
  return r;
}
module.exports = { ghlRouter, normalize, parseExit, DEFAULT_MAP };
