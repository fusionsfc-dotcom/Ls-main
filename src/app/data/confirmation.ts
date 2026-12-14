// Keep unpublished fields empty until the owner confirms each item.
export const TODO_CONFIRM = {
  jeju: { asOf: '', source: '', regionalBreakdown: '', specialtyBreakdown: '' },
  diagnosis: { deliverables: '', replyChannel: '', turnaround: '' },
  pilot: { ownership: '', deletion: '', materials: '', vat: '', term: '', extraCosts: '' },
  business: { name: '', representative: '', registration: '', address: '', email: '' },
  notifications: { channel: '' }, // Receiver addresses belong only in server environment variables.
  products: { platform: '', app: '', care: '', website: '', office: '', hospitals: '' },
  projectResults: '',
};
