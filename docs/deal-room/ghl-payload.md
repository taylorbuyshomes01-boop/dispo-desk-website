# GoHighLevel deal-sync webhook

`POST https://www.godispodesk.com/api/webhooks/ghl/deal-sync`

**Auth:** header `x-deal-room-secret: <GHL_WEBHOOK_SECRET>` (or `Authorization: Bearer <secret>`). GHL Workflow "Webhook" action supports custom headers.

**Location:** LSC Investments `JWrxhCfzKypakgaWZVom` (if a location id is sent, it must match).
**Pipelines:** `1C. Novation - Listing` (`FdrX2oRqM9wm5j3Mg6UL`) = `novation`. `1A. Deal Intake` = `cash`: set `GHL_PIPELINE_CASH_ID`, or send `"exit_type": "cash"`. Anything else returns 422.

## Required
| Logical field | Keys accepted (first match wins) |
| --- | --- |
| opportunity id | `opportunity_id`, `opportunityId`, `opportunity.id`, or `id` when `type` starts with `Opportunity` |
| JV partner email (the opportunity's primary contact) | `email`, `contact.email`, `contact_email`, `contactEmail` |
| property address | `property_address`, `propertyAddress`, `customData.property_address`, or the opportunity custom field id `o4jY6TfsOzw6Jp03IAJJ` in `customFields[]` (`fieldValue` or `value`) |

## Optional
`pipeline_id`/`pipelineId`, `stage`/`pipelineStageName`/`pipeline_stage_name` (or `pipelineStageId` + `GHL_STAGE_MAP`), `contact_id`, `full_name`/`contact.name`/`first_name`+`last_name`, `phone`, `city_state` or `city`+`state`, `seller_coe_date`, `jv_buyer_coe_date` (YYYY-MM-DD, MM/DD/YYYY or ISO), `is_foreclosure` (`yes/true/1`), `title_opened_date`, `assigned_realtor`, `assigned_dispo_rep_email` + `assigned_dispo_rep_name` (also `dispo_rep_email`, `dispo_rep`, `assigned_to_name`, `assignedTo.email` ...; these drive dispo-rep access), `drive_folder_url`, `exit_type` (`cash`|`novation`).

## Customising keys
Set `GHL_FIELD_MAP` to JSON such as `{"seller_coe_date":["customData.close_date"]}`; your keys are tried before the defaults. Defaults live in `deal-room/src/routes/ghl.js` (`DEFAULT_MAP`).

## Behaviour
Idempotent on `ghl_opportunity_id` (201 first time, 200 after). The 8 TC milestones seed only on creation. Stage changes update `deals.stage`. Every call is logged to `webhook_audit_log` with secrets redacted. If `DEAL_ROOM_SEND_WELCOME=true`, a new deal emails the JV partner a magic link once.
