const express = require('express');
const multer = require('multer');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const GHL_API_KEY = process.env.GHL_API_KEY;
const GHL_LOCATION_ID = process.env.GHL_LOCATION_ID;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://godispodesk.com')
  .split(',')
  .map(function (s) { return s.trim(); })
  .filter(Boolean);

/* GHL custom field IDs (contact-level, dataType FILE_UPLOAD) on the LSC Investments location */
const PURCHASE_AGREEMENT_FIELD_ID = process.env.PURCHASE_AGREEMENT_FIELD_ID || 'YzBsmFKOYbZhqE4xVAru';
const ATTORNEY_IN_FACT_FIELD_ID   = process.env.ATTORNEY_IN_FACT_FIELD_ID   || 'DdF3bjwqyVgpQZYCh6ZJ';

const GHL_BASE = 'https://services.leadconnectorhq.com';
const GHL_VERSION = '2021-07-28';

if (!GHL_API_KEY || !GHL_LOCATION_ID) {
  console.error('Missing required env vars: GHL_API_KEY and/or GHL_LOCATION_ID');
  process.exit(1);
}

const app = express();

app.use(function (req, res, next) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.indexOf(origin) !== -1) {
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

      if (!purchaseAgreement && !attorneyInFact) {
        return res.status(400).json({ error: 'no files provided' });
      }

      const contactId = await upsertContact({
        email: email,
        firstName: req.body.first_name || '',
        lastName: req.body.last_name || '',
        phone: req.body.phone || ''
      });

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
  const resp = await fetch(GHL_BASE + '/contacts/upsert', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + GHL_API_KEY,
      'Version': GHL_VERSION,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      locationId: GHL_LOCATION_ID,
      email: fields.email,
      firstName: fields.firstName,
      lastName: fields.lastName,
      phone: fields.phone
    })
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error('contacts/upsert failed: ' + resp.status + ' ' + text);
  }

  const data = await resp.json();
  return data.contact.id;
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
