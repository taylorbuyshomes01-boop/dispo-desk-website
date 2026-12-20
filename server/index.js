const express = require('express');
const multer = require('multer');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const GHL_API_KEY = process.env.GHL_API_KEY;
const GHL_LOCATION_ID = process.env.GHL_LOCATION_ID;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://godispodesk.com,https://www.godispodesk.com')
  .split(',')
  .map(function (s) { return s.trim(); })
  .filter(Boolean);

/* GHL custom field IDs (contact-level, dataType FILE_UPLOAD) on the LSC Investments location */
const PURCHASE_AGREEMENT_FIELD_ID = process.env.PURCHASE_AGREEMENT_FIELD_ID || 'YzBsmFKOYbZhqE4xVAru';
const ATTORNEY_IN_FACT_FIELD_ID   = process.env.ATTORNEY_IN_FACT_FIELD_ID   || 'DdF3bjwqyVgpQZYCh6ZJ';

/* GHL user IDs — maps the JV form's "Pick Your Rep" value to who the contact gets assigned to */
const REP_USER_IDS = {
  'Taylor Ford':    'hTCOpKGZPV0oVBWg7BNK',
  'Moe S':          'sEoUluGW3fwH9dDt0VbE',
  'Kevin Stevens':  'KiomMhzcQsmIM0vtEIBN',
  'Marc K':         'zsJf1WN16W6vgkh9Nn3r',
  'Dispo Joe':      '5kOcz2SL3cATtEz5ohxZ'
  /* "Other" intentionally has no mapping — leaves the contact unassigned for manual routing */
};

const GHL_BASE = 'https://services.leadconnectorhq.com';
const GHL_VERSION = '2021-07-28';

if (!GHL_API_KEY || !GHL_LOCATION_ID) {
  console.error('Missing required env vars: GHL_API_KEY and/or GHL_LOCATION_ID');
  process.exit(1);
}

const app = express();

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.indexOf(origin) !== -1) return true;
  /* Also allow the bare/www variant of any configured origin, so this doesn't
     silently break again if the canonical domain ever adds or drops "www." */
  return ALLOWED_ORIGINS.some(function (allowed) {
    return origin === allowed.replace('https://www.', 'https://')
        || origin === allowed.replace('https://', 'https://www.');
  });
}

app.use(function (req, res, next) {
  const origin = req.headers.origin;
  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 2 }
});

app.get('/health', function (req, res) { res.json({ ok: true }); });

app.post(
  '/api/jv-upload',
  upload.fields([
    { name: 'purchase_agreement', maxCount: 1 },
    { name: 'attorney_in_fact', maxCount: 1 }
  ]),
  async function (req, res) {
    try {
      const email = (req.body.email || '').trim();
      if (!email) return res.status(400).json({ error: 'email is required' });

      const files = req.files || {};
      const purchaseAgreement = files.purchase_agreement && files.purchase_agreement[0];
      const attorneyInFact = files.attorney_in_fact && files.attorney_in_fact[0];

      const assignedTo = REP_USER_IDS[req.body.rep] || undefined;

      const contactId = await upsertContact({
        email: email,
        firstName: req.body.first_name || '',
        lastName: req.body.last_name || '',
        phone: req.body.phone || '',
        assignedTo: assignedTo
      });

      if (assignedTo) {
        assignOpportunity(contactId, assignedTo).catch(function (err) {
          console.error('opportunity assignment failed:', err);
        });
      }

      const uploaded = [];
      if (purchaseAgreement) {
        await uploadFileToField(contactId, PURCHASE_AGREEMENT_FIELD_ID, purchaseAgreement);
        uploaded.push('purchase_agreement');
      }
      if (attorneyInFact) {
        await uploadFileToField(contactId, ATTORNEY_IN_FACT_FIELD_ID, attorneyInFact);
        uploaded.push('attorney_in_fact');
      }

      res.json({ success: true, contactId: contactId, uploaded: uploaded });
    } catch (err) {
      console.error('jv-upload failed:', err);
      res.status(502).json({ error: 'upload failed' });
    }
  }
);

async function upsertContact(fields) {
  const body = {
    locationId: GHL_LOCATION_ID,
    email: fields.email,
    firstName: fields.firstName,
    lastName: fields.lastName,
    phone: fields.phone
  };
  if (fields.assignedTo) body.assignedTo = fields.assignedTo;

  const resp = await fetch(GHL_BASE + '/contacts/upsert', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + GHL_API_KEY,
      'Version': GHL_VERSION,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error('contacts/upsert failed: ' + resp.status + ' ' + text);
  }

  const data = await resp.json();
  return data.contact.id;
}

function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

/* The JV webhook's own GHL workflow creates the deal's Opportunity asynchronously (separate
   from this service), so it may not exist yet the instant we look — retry for up to ~20s. */
async function assignOpportunity(contactId, assignedTo) {
  for (var attempt = 0; attempt < 7; attempt++) {
    const resp = await fetch(
      GHL_BASE + '/opportunities/search'
        + '?location_id=' + encodeURIComponent(GHL_LOCATION_ID)
        + '&contact_id=' + encodeURIComponent(contactId),
      {
        headers: {
          'Authorization': 'Bearer ' + GHL_API_KEY,
          'Version': GHL_VERSION
        }
      }
    );

    if (resp.ok) {
      const data = await resp.json();
      const opportunities = data.opportunities || [];
      if (opportunities.length > 0) {
        const opportunity = opportunities[0];
        const updateResp = await fetch(GHL_BASE + '/opportunities/' + opportunity.id, {
          method: 'PUT',
          headers: {
            'Authorization': 'Bearer ' + GHL_API_KEY,
            'Version': GHL_VERSION,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ assignedTo: assignedTo })
        });
        if (!updateResp.ok) {
          const text = await updateResp.text();
          throw new Error('opportunities update failed: ' + updateResp.status + ' ' + text);
        }
        return;
      }
    }

    await sleep(3000);
  }

  console.error('no opportunity found for contact ' + contactId + ' after retries');
}

async function uploadFileToField(contactId, fieldId, file) {
  const formData = new FormData();
  const uuid = crypto.randomUUID();
  const blob = new Blob([file.buffer], { type: file.mimetype });
  formData.append(fieldId + '_' + uuid, blob, file.originalname);

  const url = GHL_BASE + '/forms/upload-custom-files'
    + '?locationId=' + encodeURIComponent(GHL_LOCATION_ID)
    + '&contactId=' + encodeURIComponent(contactId);

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + GHL_API_KEY,
      'Version': GHL_VERSION
    },
    body: formData
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error('forms/upload-custom-files failed: ' + resp.status + ' ' + text);
  }
}

app.listen(PORT, function () {
  console.log('dispo-desk-uploads listening on ' + PORT);
});
