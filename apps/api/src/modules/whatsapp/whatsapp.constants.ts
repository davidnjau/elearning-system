/// Separate from whatsapp.module.ts to avoid a circular import: the module
/// imports WhatsAppSendService (via its providers array) and
/// WhatsAppSendService needs this constant — importing it from the module
/// file created a TDZ error at runtime ("Cannot access
/// 'WHATSAPP_OUTBOUND_QUEUE' before initialization"), not caught by tsc
/// since it's an ESM module-evaluation-order issue, not a type error.
///
/// Must match apps/worker's queue.module.ts literal — apps/api is a
/// producer only (no @Processor here); apps/worker is the sole consumer.
export const WHATSAPP_OUTBOUND_QUEUE = "whatsapp-outbound";
